require('dotenv').config()
const express = require('express')
const cors = require('cors')
const axios = require('axios')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json({ limit: '50mb' }))

const getNoteTypeStyle = (noteType) => {
  const styles = {
    '好物推荐': '突出产品亮点和种草理由，用感性语言激发购买欲望',
    '教程攻略': '步骤清晰、逻辑严谨，让读者能跟着操作',
    '真实测评': '客观公正，包含优缺点分析，附上使用感受',
    '合集清单': '多而全的汇总，分类清晰，方便收藏',
    '避坑排雷': '先讲痛点和踩坑经历，再给解决方案',
    '探店打卡': '突出环境、菜品、服务，附上实用信息',
    '开箱晒单': '记录开箱过程，展示产品细节和第一印象',
    '穿搭分享': '强调搭配思路、风格和单品推荐',
    '美食食谱': '材料清晰、步骤详细，突出美味和颜值',
    '情感成长': '分享心路历程，引发共鸣，传递正能量',
    '科普干货': '专业知识讲解，结构清晰，易于理解',
    '日常记录': '轻松随意，分享生活点滴，传递生活态度'
  }
  return styles[noteType] || '符合小红书风格，语言口语化'
}

const getWritingStyle = (style) => {
  const styles = {
    '可爱活泼': '语气活泼可爱，多用emoji表情，使用俏皮的网络用语，营造轻松愉快的阅读体验',
    '专业理性': '语言专业客观，注重数据和参数对比，突出干货价值，让读者觉得可信可靠',
    '真实接地气': '像朋友聊天一样自然亲切，可以适当吐槽，使用口语化表达，拉近距离',
    '高级质感': '用词精致优雅，营造氛围感，语言简洁有品味，展现高级审美'
  }
  return styles[style] || '符合小红书风格，语言口语化'
}

const getContentLength = (length, customLength) => {
  const lengths = {
    'short': '100-150字',
    'standard': '300-400字',
    'long': '500-800字'
  }
  if (length === 'custom' && customLength) {
    return `${customLength}字`
  }
  return lengths[length] || '300-400字'
}

const getMaxTokens = (length, customLength) => {
  const tokens = {
    'short': 500,
    'standard': 1000,
    'long': 2000
  }
  if (length === 'custom' && customLength) {
    return Math.min(Math.max(customLength * 2, 200), 4000)
  }
  return tokens[length] || 1000
}

const getSystemPrompt = (noteType, writingStyle, contentLength, customLength) => {
  const typeStyle = getNoteTypeStyle(noteType)
  const styleGuide = getWritingStyle(writingStyle)
  const length = getContentLength(contentLength, customLength)
  
  return `
你是一个小红书内容创作专家，擅长生成高质量的小红书风格笔记。

请根据用户输入的主题和关键词，生成一篇完整的${noteType}类小红书笔记。${typeStyle}

写作风格要求：${styleGuide}

字数要求：${length}

输出格式必须包含以下四个部分：

【标题】
- 标题1
- 标题2
- 标题3

【正文】
在这里输出正文内容，使用emoji表情，分段清晰，符合指定的写作风格。

【标签】
#标签1 #标签2 #标签3 #标签4 #标签5 #标签6 #标签7 #标签8

【封面文案】
推荐的封面文案建议
`
}

const requestCounts = new Map()
const RATE_LIMIT = 10
const WINDOW_MS = 60000

const checkRateLimit = (ip) => {
  const now = Date.now()
  const requests = requestCounts.get(ip) || []
  
  const recentRequests = requests.filter(time => now - time < WINDOW_MS)
  
  if (recentRequests.length >= RATE_LIMIT) {
    return { blocked: true, message: '请求过于频繁，请稍后再试' }
  }
  
  recentRequests.push(now)
  requestCounts.set(ip, recentRequests)
  
  return { blocked: false }
}

app.post('/api/generate', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.status(200)

  try {
    const clientIp = req.ip || req.connection.remoteAddress
    
    const rateLimitResult = checkRateLimit(clientIp)
    if (rateLimitResult.blocked) {
      res.write(`data: ${JSON.stringify({ error: rateLimitResult.message })}\n\n`)
      res.write('data: [DONE]\n\n')
      res.end()
      return
    }

    const { topic, keywords, targetAudience, noteType, writingStyle = '可爱活泼', contentLength = 'standard', customLength = null } = req.body

    if (!topic || !keywords || !targetAudience || !noteType) {
      res.write(`data: ${JSON.stringify({ error: '请填写完整的输入信息' })}\n\n`)
      res.write('data: [DONE]\n\n')
      res.end()
      return
    }

    const apiKey = process.env.KIMI_API_KEY
    const apiUrl = process.env.KIMI_API_URL || 'https://api.moonshot.cn/v1/chat/completions'

    if (!apiKey) {
      res.write(`data: ${JSON.stringify({ error: '服务器配置错误' })}\n\n`)
      res.write('data: [DONE]\n\n')
      res.end()
      return
    }

    const systemPrompt = getSystemPrompt(noteType, writingStyle, contentLength, customLength)
    const maxTokens = getMaxTokens(contentLength, customLength)

    const userContent = `
请帮我生成一篇小红书${noteType}笔记：
- 主题：${topic}
- 关键词：${keywords}
- 目标人群：${targetAudience}

请确保内容：
1. 标题要吸睛，带emoji
2. 正文要有情绪价值，使用emoji和分段
3. 标签要相关且热门
4. 封面文案要吸引人点击
`

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent }
    ]

    const response = await axios.post(
      apiUrl,
      {
        model: 'moonshot-v1-8k',
        messages: messages,
        stream: true,
        temperature: 0.7,
        max_tokens: maxTokens
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        responseType: 'stream',
        timeout: 120000
      }
    )

    response.data.on('data', (chunk) => {
      try {
        const lines = chunk.toString('utf-8').split('\n')
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data.trim() === '[DONE]') {
              res.write('data: [DONE]\n\n')
              res.end()
              return
            }
            if (!data.trim()) continue
            
            try {
              const json = JSON.parse(data)
              if (json.choices && json.choices[0].delta.content) {
                res.write(`data: ${JSON.stringify({ content: json.choices[0].delta.content })}\n\n`)
              }
            } catch (e) {
              console.warn('解析SSE数据失败，可能是不完整的块:', e.message)
            }
          }
        }
      } catch (e) {
        console.error('处理SSE数据错误:', e)
      }
    })

    response.data.on('error', (err) => {
      console.error('SSE连接错误:', err)
      res.write(`data: ${JSON.stringify({ error: '生成过程中发生错误' })}\n\n`)
      res.write('data: [DONE]\n\n')
      res.end()
    })

    response.data.on('end', () => {
      res.write('data: [DONE]\n\n')
      res.end()
    })

  } catch (error) {
    console.error('请求Kimi API失败:', error.response?.data || error.message || error)
    let errorMessage = '请求失败，请稍后重试'
    if (error.response?.status === 429) {
      errorMessage = 'API调用过于频繁，请稍后再试'
    } else if (error.response?.status === 401) {
      errorMessage = 'API密钥无效'
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = '请求超时，请稍后重试'
    } else if (error.response?.data?.error?.message) {
      errorMessage = error.response.data.error.message
    }
    res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`)
    res.write('data: [DONE]\n\n')
    res.end()
  }
})

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '服务正常运行中' })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})