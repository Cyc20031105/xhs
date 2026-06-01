<template>
  <div class="container">
    <div class="header">
      <div class="logo">
        <span class="logo-icon">📝</span>
        <h1>小红书 AI 笔记生成器</h1>
      </div>
      <p class="subtitle">输入主题，AI帮你生成高质量小红书笔记</p>
    </div>

    <div class="main-content">
      <div class="input-section">
        <el-card class="input-card">
          <el-form :model="form" label-width="100px">
            <el-form-item label="笔记主题" prop="topic">
              <el-input
                v-model="form.topic"
                placeholder="例如：春日护肤好物分享"
                class="input-item"
              />
            </el-form-item>

            <el-form-item label="关键词" prop="keywords">
              <el-input
                v-model="form.keywords"
                placeholder="例如：敏感肌、保湿、面霜"
                class="input-item"
              />
            </el-form-item>

            <el-form-item label="目标人群" prop="targetAudience">
              <el-select
                v-model="form.targetAudience"
                placeholder="请选择目标人群"
                class="input-item"
              >
                <el-option label="学生党" value="学生党" />
                <el-option label="职场女性" value="职场女性" />
                <el-option label="宝妈" value="宝妈" />
                <el-option label="美妆爱好者" value="美妆爱好者" />
                <el-option label="健身达人" value="健身达人" />
                <el-option label="美食爱好者" value="美食爱好者" />
                <el-option label="旅行达人" value="旅行达人" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>

            <el-form-item label="笔记类型" prop="noteType">
              <el-select
                v-model="form.noteType"
                placeholder="请选择笔记类型"
                class="input-item"
                :max-height="250"
              >
                <el-option label="好物推荐" value="好物推荐" />
                <el-option label="教程攻略" value="教程攻略" />
                <el-option label="真实测评" value="真实测评" />
                <el-option label="合集清单" value="合集清单" />
                <el-option label="避坑排雷" value="避坑排雷" />
                <el-option label="探店打卡" value="探店打卡" />
                <el-option label="开箱晒单" value="开箱晒单" />
                <el-option label="穿搭分享" value="穿搭分享" />
                <el-option label="美食食谱" value="美食食谱" />
                <el-option label="情感成长" value="情感成长" />
                <el-option label="科普干货" value="科普干货" />
                <el-option label="日常记录" value="日常记录" />
              </el-select>
            </el-form-item>

            <el-form-item label="文案风格" prop="writingStyle">
              <el-radio-group v-model="form.writingStyle" class="radio-group">
                <el-radio label="可爱活泼">
                  <span class="radio-label">😊 可爱活泼</span>
                </el-radio>
                <el-radio label="专业理性">
                  <span class="radio-label">📊 专业理性</span>
                </el-radio>
                <el-radio label="真实接地气">
                  <span class="radio-label">🤝 真实接地气</span>
                </el-radio>
                <el-radio label="高级质感">
                  <span class="radio-label">✨ 高级质感</span>
                </el-radio>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="笔记长度" prop="contentLength">
              <el-select
                v-model="form.contentLength"
                placeholder="请选择笔记长度"
                class="input-item"
              >
                <el-option label="短笔记 (100-150字)" value="short" />
                <el-option label="标准笔记 (300-400字)" value="standard" />
                <el-option label="长文笔记 (500-800字)" value="long" />
                <el-option label="自定义字数" value="custom" />
              </el-select>
            </el-form-item>

            <el-form-item 
              v-if="form.contentLength === 'custom'" 
              label="目标字数" 
              prop="customLength"
            >
              <div class="custom-length-input">
                <el-input-number
                  v-model="form.customLength"
                  :min="50"
                  :max="2000"
                  :step="50"
                  placeholder="请输入目标字数"
                  class="input-item"
                />
                <span class="length-unit">字</span>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                :loading="isGenerating"
                :disabled="isGenerating || !isFormValid"
                @click="generateNote"
                class="generate-btn"
              >
                {{ isGenerating ? '生成中...' : '生成笔记' }}
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </div>

      <div class="result-section">
        <el-card class="result-card" v-if="hasResult">
          <div class="result-header">
            <h3>生成结果</h3>
            <div class="result-actions">
              <el-button
                link
                @click="copyFullText"
                class="action-btn"
              >
                <el-icon><CopyIcon /></el-icon>
                复制全文
              </el-button>
              <el-button
                link
                @click="copyTitles"
                class="action-btn"
              >
                <el-icon><CopyIcon /></el-icon>
                复制标题
              </el-button>
              <el-button
                link
                @click="copyContent"
                class="action-btn"
              >
                <el-icon><CopyIcon /></el-icon>
                复制正文
              </el-button>
              <el-button
                link
                @click="resetForm"
                class="reset-btn"
              >
                重新生成
              </el-button>
            </div>
          </div>

          <div v-if="result.titles && result.titles.length" class="result-item">
            <h4 class="result-title">📌 标题备选</h4>
            <ul class="title-list">
              <li
                v-for="(title, index) in result.titles"
                :key="index"
                class="title-item"
                @click="copyToClipboard(title)"
              >
                <span class="title-number">{{ index + 1 }}</span>
                <span>{{ title }}</span>
                <el-icon class="copy-icon" :size="16"><CopyIcon /></el-icon>
              </li>
            </ul>
          </div>

          <div v-if="result.content" class="result-item">
            <h4 class="result-title">📝 正文内容</h4>
            <div class="content-box" v-html="formattedContent"></div>
          </div>

          <div v-if="result.tags" class="result-item">
            <h4 class="result-title">🏷️ 标签</h4>
            <div class="tags-box">
              <span
                v-for="(tag, index) in result.tags"
                :key="index"
                class="tag-item"
                @click="copyToClipboard(tag)"
              >
                {{ tag }}
              </span>
            </div>
          </div>

          <div v-if="result.cover" class="result-item">
            <h4 class="result-title">🎬 封面文案</h4>
            <div class="cover-box">{{ result.cover }}</div>
          </div>
        </el-card>

        <div v-if="isGenerating" class="loading-card">
          <div class="loading-content">
            <el-icon :size="48" class="loading-spinner"><Loading /></el-icon>
            <p class="loading-text">AI正在努力生成中...</p>
            <div class="stream-content" v-if="streamContent">
              <pre>{{ streamContent }}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="history-section">
      <el-card class="history-card">
        <div class="history-header" @click="toggleHistory">
          <h3>📜 历史记录</h3>
          <el-icon :class="{ 'rotate': isHistoryOpen }"><ArrowDown /></el-icon>
        </div>
        <div v-show="isHistoryOpen" class="history-content">
          <div v-if="historyList.length === 0" class="empty-history">
            <p>暂无历史记录</p>
          </div>
          <div v-else class="history-list">
            <div
              v-for="(item, index) in historyList"
              :key="index"
              class="history-item"
              @click="loadHistory(item)"
            >
              <div class="history-topic">{{ item.topic }}</div>
              <div class="history-meta">
                <span>{{ item.noteType }}</span>
                <span class="history-time">{{ formatTime(item.timestamp) }}</span>
              </div>
              <el-icon class="history-arrow"><ArrowRight /></el-icon>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <div class="footer">
      <p>✨ 小红书 AI 笔记生成器 | 让创作更简单</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  DocumentCopy as CopyIcon, 
  Loading, 
  ArrowDown, 
  ArrowRight 
} from '@element-plus/icons-vue'

const form = ref({
  topic: '',
  keywords: '',
  targetAudience: '',
  noteType: '',
  writingStyle: '可爱活泼',
  contentLength: 'standard',
  customLength: 500
})

const isGenerating = ref(false)
const streamContent = ref('')
const hasResult = ref(false)
const isHistoryOpen = ref(false)

const result = ref({
  titles: [],
  content: '',
  tags: [],
  cover: ''
})

const historyList = ref([])

const isFormValid = computed(() => {
  const baseValid = form.value.topic && form.value.keywords && form.value.targetAudience && form.value.noteType
  if (form.value.contentLength === 'custom') {
    return baseValid && form.value.customLength && form.value.customLength >= 50 && form.value.customLength <= 2000
  }
  return baseValid
})

const formattedContent = computed(() => {
  if (!result.value.content) return ''
  return result.value.content.replace(/\n/g, '<br/>')
})

onMounted(() => {
  loadHistoryList()
})

const loadHistoryList = () => {
  try {
    const stored = localStorage.getItem('xiaohongshu_history')
    if (stored) {
      historyList.value = JSON.parse(stored)
    }
  } catch (e) {
    console.error('加载历史记录失败:', e)
  }
}

const saveToHistory = () => {
  const record = {
    topic: form.value.topic,
    keywords: form.value.keywords,
    targetAudience: form.value.targetAudience,
    noteType: form.value.noteType,
    writingStyle: form.value.writingStyle,
    contentLength: form.value.contentLength,
    customLength: form.value.customLength,
    result: result.value,
    timestamp: Date.now()
  }
  
  historyList.value.unshift(record)
  if (historyList.value.length > 10) {
    historyList.value = historyList.value.slice(0, 10)
  }
  
  try {
    localStorage.setItem('xiaohongshu_history', JSON.stringify(historyList.value))
  } catch (e) {
    console.error('保存历史记录失败:', e)
  }
}

const toggleHistory = () => {
  isHistoryOpen.value = !isHistoryOpen.value
}

const loadHistory = (item) => {
  form.value.topic = item.topic
  form.value.keywords = item.keywords
  form.value.targetAudience = item.targetAudience
  form.value.noteType = item.noteType
  form.value.writingStyle = item.writingStyle
  form.value.contentLength = item.contentLength
  form.value.customLength = item.customLength || 500
  
  if (item.result) {
    result.value = item.result
    hasResult.value = true
  }
  
  isHistoryOpen.value = false
}

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  
  if (diff < 60000) {
    return '刚刚'
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  } else {
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`
  }
}

const generateNote = async () => {
  if (!isFormValid.value) return

  isGenerating.value = true
  streamContent.value = ''
  hasResult.value = false

  let reader = null

  try {
    const requestData = {
      topic: form.value.topic,
      keywords: form.value.keywords,
      targetAudience: form.value.targetAudience,
      noteType: form.value.noteType,
      writingStyle: form.value.writingStyle,
      contentLength: form.value.contentLength,
      customLength: form.value.contentLength === 'custom' ? form.value.customLength : null
    }

    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestData)
    })

    if (!response.ok) {
      let errorMsg = '请求失败，请稍后重试'
      try {
        const errorData = await response.json()
        errorMsg = errorData.error || errorData.message || errorMsg
      } catch (e) {
        const text = await response.text()
        errorMsg = text || errorMsg
      }
      throw new Error(errorMsg)
    }

    if (!response.body) {
      throw new Error('响应体为空')
    }

    reader = response.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      
      if (done) {
        if (buffer.trim()) {
          const lines = buffer.split('\n')
          for (const line of lines) {
            processSSELine(line)
          }
        }
        break
      }

      buffer += decoder.decode(value, { stream: true })

      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (processSSELine(line)) {
          return
        }
      }
    }

    finishGeneration()
  } catch (error) {
    isGenerating.value = false
    console.error('生成失败:', error)
    ElMessage.error(error.message || '生成失败，请稍后重试')
  } finally {
    if (reader) {
      try {
        reader.cancel()
      } catch (e) {
        console.warn('取消读取失败:', e)
      }
    }
  }
}

const processSSELine = (line) => {
  if (!line.startsWith('data: ')) {
    return false
  }
  
  const data = line.slice(6)
  const trimmedData = data.trim()
  
  if (trimmedData === '[DONE]') {
    finishGeneration()
    return true
  }
  
  if (!trimmedData) {
    return false
  }

  try {
    const json = JSON.parse(trimmedData)
    if (json.error) {
      throw new Error(json.error)
    }
    if (json.content) {
      streamContent.value += json.content
    }
  } catch (e) {
    console.warn('解析SSE数据失败，可能是不完整的块:', e.message)
  }
  
  return false
}

const finishGeneration = () => {
  isGenerating.value = false
  parseResult(streamContent.value)
  streamContent.value = ''
  hasResult.value = true
  saveToHistory()
}

const parseResult = (content) => {
  const titleMatch = content.match(/【标题】([\s\S]*?)【正文】/)
  const contentMatch = content.match(/【正文】([\s\S]*?)【标签】/)
  const tagsMatch = content.match(/【标签】([\s\S]*?)【封面文案】/)
  const coverMatch = content.match(/【封面文案】([\s\S]*)$/)

  result.value = {
    titles: titleMatch ? titleMatch[1].trim().split('\n').filter(t => t.trim()).map(t => t.replace(/^-\s*/, '')) : [],
    content: contentMatch ? contentMatch[1].trim() : '',
    tags: tagsMatch ? tagsMatch[1].trim().split(/\s+/).filter(t => t.startsWith('#')) : [],
    cover: coverMatch ? coverMatch[1].trim() : ''
  }
}

const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('复制成功')
  } catch (err) {
    console.error('复制失败:', err)
    ElMessage.error('复制失败')
  }
}

const copyFullText = () => {
  const fullText = `
${result.value.titles.join('\n')}

${result.value.content}

${result.value.tags.join(' ')}
`.trim()
  copyToClipboard(fullText)
}

const copyTitles = () => {
  copyToClipboard(result.value.titles.join('\n'))
}

const copyContent = () => {
  copyToClipboard(result.value.content)
}

const resetForm = () => {
  form.value = {
    topic: '',
    keywords: '',
    targetAudience: '',
    noteType: '',
    writingStyle: '可爱活泼',
    contentLength: 'standard',
    customLength: 500
  }
  hasResult.value = false
  result.value = {
    titles: [],
    content: '',
    tags: [],
    cover: ''
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: linear-gradient(135deg, #fff5f5 0%, #ffe4e6 100%);
  min-height: 100vh;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
}

.header {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 8px;
}

.logo-icon {
  font-size: 36px;
}

.header h1 {
  color: #FF2442;
  font-size: 32px;
  font-weight: 600;
}

.subtitle {
  color: #999;
  font-size: 14px;
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 30px;
}

.input-section {
  position: sticky;
  top: 20px;
}

.input-card {
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(255, 36, 66, 0.1);
}

.input-item {
  width: 100%;
}

.custom-length-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.length-unit {
  color: #666;
  font-size: 14px;
}

.radio-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.radio-label {
  font-size: 14px;
}

.generate-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #FF2442 0%, #ff6b8a 100%);
  border: none;
  border-radius: 12px;
}

.generate-btn:hover {
  background: linear-gradient(135deg, #ff1a3a 0%, #ff5a7a 100%);
}

.result-section {
  min-height: 400px;
}

.result-card {
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(255, 36, 66, 0.1);
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
  flex-wrap: wrap;
  gap: 12px;
}

.result-header h3 {
  color: #FF2442;
  font-size: 18px;
  font-weight: 600;
}

.result-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  color: #FF2442;
  font-size: 13px;
}

.action-btn:hover {
  color: #ff1a3a;
}

.reset-btn {
  color: #FF2442;
}

.reset-btn:hover {
  color: #ff1a3a;
}

.result-item {
  margin-bottom: 24px;
}

.result-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.title-list {
  list-style: none;
}

.title-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.title-item:hover {
  background: #fff0f0;
}

.title-number {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FF2442;
  color: #fff;
  border-radius: 50%;
  font-size: 12px;
  margin-right: 12px;
}

.copy-icon {
  margin-left: auto;
  opacity: 0;
  transition: opacity 0.2s;
}

.title-item:hover .copy-icon {
  opacity: 1;
}

.content-box {
  background: #fafafa;
  border-radius: 8px;
  padding: 16px;
  line-height: 1.8;
  color: #333;
  white-space: pre-wrap;
}

.tags-box {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  padding: 6px 12px;
  background: linear-gradient(135deg, #fff0f0 0%, #ffe4e6 100%);
  color: #FF2442;
  border-radius: 20px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.tag-item:hover {
  background: linear-gradient(135deg, #ffe4e6 0%, #ffcccc 100%);
}

.cover-box {
  background: linear-gradient(135deg, #fff0f0 0%, #ffe4e6 100%);
  border-radius: 8px;
  padding: 16px;
  color: #FF2442;
  font-weight: 500;
}

.loading-card {
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(255, 36, 66, 0.1);
  padding: 60px 20px;
  text-align: center;
}

.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.loading-spinner {
  color: #FF2442;
  margin-bottom: 20px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  color: #666;
  font-size: 14px;
}

.stream-content {
  margin-top: 20px;
  width: 100%;
  max-height: 200px;
  overflow-y: auto;
  background: #fafafa;
  border-radius: 8px;
  padding: 16px;
  text-align: left;
  font-family: monospace;
  font-size: 13px;
  line-height: 1.6;
  color: #333;
}

.history-section {
  margin-top: 30px;
}

.history-card {
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(255, 36, 66, 0.1);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
}

.history-header h3 {
  color: #FF2442;
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.history-header .el-icon {
  color: #FF2442;
  transition: transform 0.3s;
}

.history-header .el-icon.rotate {
  transform: rotate(180deg);
}

.history-content {
  padding: 16px 20px;
}

.empty-history {
  text-align: center;
  color: #999;
  padding: 20px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background: #fafafa;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.history-item:hover {
  background: #fff0f0;
}

.history-topic {
  flex: 1;
  font-weight: 500;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-right: 12px;
  font-size: 13px;
  color: #999;
}

.history-time {
  color: #ccc;
}

.history-arrow {
  color: #FF2442;
}

.footer {
  text-align: center;
  margin-top: 60px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  color: #999;
  font-size: 12px;
}

@media (max-width: 768px) {
  .main-content {
    grid-template-columns: 1fr;
  }

  .input-section {
    position: static;
  }

  .header h1 {
    font-size: 24px;
  }

  .result-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .result-actions {
    flex-wrap: wrap;
  }
}
</style>