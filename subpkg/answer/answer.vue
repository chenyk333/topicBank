<template>
  <view class="container"
        :style="{minHeight:bghigth+'px'}">
    <!-- 顶部选项 -->
    <view class="tabs">
      <view v-for="(tab, index) in tabs"
            :key="index"
            class="tab"
            :class="{ active: activeTab === index }"
            @click="switchTab(index)">
        {{ tab }}
      </view>
    </view>

    <!-- 答题页面 -->
    <view v-if="activeTab === 0"
          class="practice-mode">
      <view class="body">
        <view class="question-number">第 {{ currentQuestionIndex + 1 }}/{{ subject_count }} 题</view>
        <view class="question-type">{{ typeName }}</view>
        <rich-text :nodes="currentQuestion.question"></rich-text>
        <view class="options">
          <!-- 单选题 -->
          <view v-if="currentQuestion.type === 'single'"
                v-for="(value, key) in currentQuestion && currentQuestion.option"
                :key="key"
                class="option"
                :class="[key === currentQuestion.answer && currentAnswer.answerTime != ''?'selected':'', key === currentAnswer.answer && currentAnswer.answer != currentQuestion.answer?'error':'']"
                @click="toggleOption(key)">
            {{ key }}.
            {{ value }}
          </view>
          <!-- 多选题 -->
          <view v-if="currentAnswer && currentQuestion.option && currentQuestion.type === 'multiple'"
                v-for="(value, key) in filteredOptions(currentQuestion.option)"
                :key="key"
                class="option"
                :class="[
                  currentAnswer.answerTime === '' && currentAnswer.answer.includes(key) ? 'selected' : '',
                  currentAnswer.answerTime !== '' && currentAnswer.answer.includes(key) && currentQuestion.answer.includes(key) ? 'selected' : '',
                  currentAnswer.answerTime !== '' && currentAnswer.answer.includes(key) && !currentQuestion.answer.includes(key) ? 'error' : '',
                  currentAnswer.answerTime !== '' && !currentAnswer.answer.includes(key) && currentQuestion.answer.includes(key) ? 'error' : ''
                ]"
                @click="toggleOption(key)">
            {{ key }}.
            {{ value }}
          </view>
          <!-- 判断题 -->
          <view v-if="currentQuestion.type === 'judge'">
            <view class="option"
                  :class="[currentAnswer.answer!='' && currentQuestion.answer==='正确' && currentAnswer.answer==='正确'?'selected':'',currentAnswer.answer!='' && currentAnswer.answer === '正确' && currentQuestion.answer === '错误'?'error':'']"
                  @click="toggleOption('正确')">
              正确
            </view>
            <view class="option"
                  :class="[currentAnswer.answer!='' && currentQuestion.answer==='错误' && currentAnswer.answer==='错误'?'selected':'',currentAnswer.answer!='' && currentAnswer.answer === '错误' && currentQuestion.answer === '正确'?'error':'']"
                  @click="toggleOption('错误')">
              错误
            </view>
          </view>
          <!-- 填空题 -->
          <view v-if="currentQuestion.type === 'fill'">
            <view class="inputOption"
                  v-for="n in currentQuestion.option.count"
                  :key="n">
              <input v-model="currentAnswer.answer[n]"
                     :placeholder="'请输入第' + (n+1) + '空答案'"
                     class="fill-input" />
            </view>
          </view>
        </view>
        <view class="submit-btn"
              v-if="currentQuestion.type != 'single' && currentAnswer.answerTime == '' && currentQuestion.type != 'judge'"
              @click="checkAnswer()">提交答案</view>
        <view class="submit-btn"
              v-if="currentAnswer && currentAnswer.answerTime != ''"
              @click="again()">重答此题</view>
        <view class="ans"
              v-if="currentAnswer && currentAnswer.answerTime != ''">
          <view class="ansitem"
                v-if="currentQuestion.type === 'fill'">正确答案: <view class="ansinfo">{{ formatFillAnswer(currentQuestion.answer) }}</view>
          </view>
          <view class="ansitem"
                v-else>正确答案: <view class="ansinfo">{{ currentQuestion.answer }}</view>
          </view>
          <view class="ansitem"
                v-if="currentQuestion && currentQuestion.type == 'multiple'">你的答案: <view class="ansinfo">{{ currentAnswer.answer.join('') }}</view>
          </view>
          <view class="ansitem"
                v-if="currentQuestion && currentQuestion.type == 'fill'">你的答案: <view class="ansinfo">{{ currentAnswer.answer.join(',')  }}</view>
          </view>
          <view class="ansitem"
                v-if="currentQuestion && currentQuestion.type != 'fill' && currentQuestion.type != 'multiple'">你的答案: <view class="ansinfo">{{ currentAnswer.answer }}</view>
          </view>
        </view>
      </view>

      <view class="explanation"
            v-if="currentAnswer.answerTime!=''">
        <view class="extitle">解析: </view>
        <view class="excontent">{{ currentQuestion.explanation || '暂无解析' }}</view>
      </view>
    </view>

    <!-- 背题页面 -->
    <view v-else-if="activeTab === 1"
          class="practice-mode">
      <view class="body">
        <view class="question-number">第 {{ currentQuestionIndex + 1 }}/{{ subject_count }}题</view>
        <view class="question-type">{{ typeName }}</view>
        <rich-text :nodes="currentQuestion.question"></rich-text>
        <view class="options">
          <!-- 单选题 -->
          <view v-if="currentQuestion.type === 'single'"
                v-for="(value, key) in currentQuestion && currentQuestion.option"
                :key="key"
                class="option"
                :class="[key ===  currentQuestion.answer?'ansewered':'']">
            {{ key }}.
            {{ value }}
          </view>
          <!-- 多选题 -->
          <view v-if="currentQuestion.type === 'multiple'"
                v-for="(value, key) in currentQuestion && currentQuestion.option"
                :key="key"
                class="option"
                :class="[currentQuestion.answer.includes(key)?'ansewered':'']">
            {{ key }}.
            {{ value }}
          </view>
          <!-- 判断题 -->
          <view v-if="currentQuestion.type === 'judge'">
            <view class="option"
                  :class="[currentQuestion.answer==='正确'?'ansewered':'']">
              正确
            </view>
            <view class="option"
                  :class="[currentQuestion.answer==='错误'?'ansewered':'']">
              错误
            </view>
          </view>
          <!-- 填空题 -->
          <view v-if="currentQuestion.type === 'fill'">
            <view class="inputOption"
                  v-for="n in currentQuestion.option.count"
                  :key="n">
              <view class="fill-input"
                    :class="[currentQuestion.answer?'ansewered':'']">
                {{currentQuestion.answer[n]}}
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="explanation">
        <view class="extitle">解析: </view>
        <view class="excontent">{{ currentQuestion.explanation || '暂无解析' }}</view>
      </view>
    </view>

    <!-- 切换题目页面 -->
    <view v-else-if="activeTab === 2"
          class="question-overview">
      <view class="overview-header">
        <text class="overview-title">答题进度概览</text>

        <!-- 总体进度条 -->
        <view class="progress-section">
          <view class="progress-info">
            <text>总进度：{{ answeredCount }}/{{ answerList.length }}</text>
            <text>{{ progressPercentage }}%</text>
          </view>
          <view class="progress-bar">
            <view class="progress-fill"
                  :style="{ width: progressPercentage + '%' }"></view>
          </view>
        </view>

        <view class="stats">
          <view class="stat-item">
            <view class="stat-dot correct"></view>
            <text>正确：{{ correctCount }}</text>
          </view>
          <view class="stat-item">
            <view class="stat-dot error"></view>
            <text>错误：{{ errorCount }}</text>
          </view>
          <view class="stat-item">
            <view class="stat-dot unanswered"></view>
            <text>未答：{{ unansweredCount }}</text>
          </view>
        </view>
      </view>

      <view class="question-grid">
        <view v-for="(item, index) in answerList"
              :key="index"
              class="question-item"
              :class="[getQuestionStatus(item), { current: index === currentQuestionIndex }]"
              @click="jumpToQuestion(index)">
          <text class="question-number">{{ index + 1 }}</text>
        </view>
      </view>

      <view class="clear-btn"
            @click="clearAllAnswers">
        <uni-icons type="trash"
                   size="22"
                   color="#fff"
                   style="margin-right: 8rpx;" />
        清空所有答题记录
      </view>
    </view>

    <!-- 底部三个按钮 -->
    <view class="bottom-buttons"
          v-if="activeTab !== 2">
      <view class="nav-btn"
            @click="prevQuestion"
            :disabled="currentQuestionIndex === 0">
        上一题
      </view>
      <view class="nav-btn"
            @click="nextQuestion"
            :disabled="currentQuestionIndex === subject_count - 1">
        下一题
      </view>
      <view class="delete-btn"
            v-if="isQuestionFavorited"
            :class="{ active: isQuestionFavorited }"
            @click="toggleFavorite()">
        <uni-icons type="star-filled"
                   size="18"
                   color="#ffca3e"></uni-icons>
        <view>收藏</view>
      </view>
      <view class="delete-btn"
            v-else
            :class="{ active: isQuestionFavorited }"
            @click="toggleFavorite()">
        <uni-icons type="star"
                   size="18"
                   color="#ffca3e"></uni-icons>
        <view>收藏</view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data () {
    return {
      chapterId: null,
      subjectId: '',
      examId: null,
      practiceId: null,
      queryData: {
        pageNum: 1,
        pageSize: 1000,
      },
      subject_count: 0,
      tabs: ['答题', '背题', '答题记录'],
      activeTab: 0,
      bghigth: 0,
      questions: [],
      currentQuestionIndex: 0,
      answerList: [],
      noteList: [],
      isLoading: false,
      answerTime: 0,
      answerTimeInterval: null,// 添加定时器ID
      qname: ''
    };
  }, async onPullDownRefresh () {
    try {
      // 先保存当前答题记录到缓存，防止刷新后丢失
      this.saveAnswerListToStorage();
      // 优先加载题目数据
      await this.getQuestions();
      // 重新从缓存读取题目
      this.questions = uni.getStorageSync(this.qname) || [];
      // 数据加载完成后再统计题目
      this.process();
    } catch (err) {
      console.error('刷新失败:', err);
      uni.showToast({ title: '刷新失败', icon: 'none' });
    } finally {
      uni.stopPullDownRefresh();
    }
    // 非阻塞刷新收藏列表
    this.loadCollectList().catch(e => {
      console.error('刷新收藏列表失败:', e);
    });
  }, onLoad (options) {
    // 接收传递的参数
    this.subjectId = options.subjectId || null;
    this.subject_count = options.subjectCount || null;
    this.chapterId = options.chapterId || null;
    this.examId = options.examId || null;
    this.practiceId = options.practiceId || null;
    this.queryData.subjectId = this.subjectId;
    if (this.chapterId) { this.queryData.chapterId = this.chapterId; this.qname = 'questionsChapter' + this.queryData.chapterId + this.queryData.subjectId }
    if (this.examId) { this.queryData.examId = this.examId; this.qname = 'questionsExam' + this.queryData.examId + this.queryData.subjectId }
    if (this.practiceId) { this.queryData.practiceId = this.practiceId; this.qname = 'questionsPractice' + this.queryData.practiceId + this.queryData.subjectId }
  }, onUnload () {
    // 停止答题时间循环
    this.stopAnswerTimeLoop();

    // 更新答题记录到缓存
    this.saveAnswerListToStorage();
  }, onHide () {
    // 页面隐藏时也保存答题记录
    this.stopAnswerTimeLoop();
    this.saveAnswerListToStorage();
  }, async onShow () {
    //获取页面高度赋值给this.bghigth
    this.bghigth = uni.getSystemInfoSync().windowHeight;
    // 从本地缓存加载答题时间（int值）
    this.answerTime = uni.getStorageSync(this.qname + 'time') || 0;
    // 优先加载题目（核心功能）
    try {
      await this.getStorage();
      this.process();
    } catch (e) {
      console.error('加载题目失败:', e);
      uni.showToast({ title: '加载题目失败，请下拉刷新', icon: 'none' });
    }
    // 非阻塞加载收藏列表（不影响题目显示）
    this.loadCollectList().catch(e => {
      console.error('加载收藏列表失败:', e);
    });
    // 启动答题时间循环检查
    this.startAnswerTimeLoop();
  }, computed: {
    currentQuestion () {
      return this.questions[this.currentQuestionIndex] || { option: {}, answer: '', type: '' };
    }, currentAnswer () {
      return this.answerList[this.currentQuestionIndex] || { state: '', answer: '', answerTime: '', questionsId: '' };
    }, typeName () {
      let typeName = this.currentQuestion?.type || '';
      if (typeName === 'single') return '单选题'
      if (typeName === 'multiple') return '多选题'
      if (typeName === 'judge') return '判断题'
      if (typeName === 'fill') return '填空题'
    }, isQuestionFavorited () {
      return this.$store.state.collectList.find(collectItem => (this.currentQuestion && collectItem.questionsId === this.currentQuestion.id)) || 0
    }, currentNote () {
      return this.noteList[this.currentQuestionIndex] || null;
    }, currentDate () {
      // Get current Beijing time (UTC+8)
      const now = new Date();
      const beijingTime = new Date(now.getTime() + (8 * 60 * 60 * 1000));
      return beijingTime;
    },

    // 统计正确答案数量
    correctCount () {
      return this.answerList.filter(item => item.state === 1).length;
    },

    // 统计错误答案数量
    errorCount () {
      return this.answerList.filter(item => item.state === 0).length;
    },

    // 统计未回答数量
    unansweredCount () {
      return this.answerList.filter(item => item.state === '').length;
    },

    // 统计已回答数量
    answeredCount () {
      return this.answerList.filter(item => item.state !== '').length;
    },

    // 计算完成百分比
    progressPercentage () {
      if (this.answerList.length === 0) return 0;
      return Math.round((this.answeredCount / this.answerList.length) * 100);
    }
  },
  methods: {
    formatFillAnswer (answer) {
      if (Array.isArray(answer)) {
        return answer.filter(item => item !== undefined && item !== null).join(', ');
      } else if (typeof answer === 'object' && answer !== null) {
        return Object.values(answer).join(', ');
      }
      return answer;
    },
    async getStorage () {
      const cachedChapters = uni.getStorageSync(this.qname);
      if (!cachedChapters || !Array.isArray(cachedChapters) || cachedChapters.length === 0) {
        try {
          await this.getQuestions();
        } catch (err) {
          console.error('获取题目失败:', err);
          uni.showToast({ title: '获取题目失败，请下拉刷新重试', icon: 'none' });
        }
      }
      this.questions = uni.getStorageSync(this.qname) || [];
    },
    process () {
      // 从缓存获取答题记录
      const cachedAnswerList = uni.getStorageSync('answerList') || [];
      // 为当前页面的题目生成 answerList
      let answerList = [];
      this.questions = this.questions.map(q => {
        // 先从缓存中查找，再从 store 中查找
        let answer = cachedAnswerList.find(item => item.questionsId === q.id)
          || this.$store.state.answerList.find(item => item.questionsId === q.id);

        if (!answer) {
          answer = {
            userWxid: this.$store.state.userInfo.user_wxid,
            state: '',
            answer: q.type === 'multiple' || q.type === 'fill' ? [] : '',
            questionsId: q.id,
            answerTime: '',
            testId: ''
          }
        } else {
          // 创建副本，避免直接修改 store/缓存 中的引用对象
          answer = { ...answer }
          answer.state = answer.recordState !== undefined ? answer.recordState : (answer.state || '')
          delete answer.recordState
        }
        answerList.push(answer)
        /* let note = this.$store.state.noteList.find(item => (item.questionsId === q.id))
        if (!note) {
          note = {
            id: null,
            userWxid: that.$store.state.userInfo.user_wxid,
            questionsId: q.id,
            content: '',
            username: that.$store.state.userInfo.username
          }
        }
        noteList.push(note) */
        if (q.type === 'fill' && typeof q.answer === 'string') {
          try {
            q.answer = JSON.parse(q.answer);
          } catch (e) {
            q.answer = [];
          }
        }
        let optionObj = q.option;
        if (typeof optionObj === 'string') {
          try {
            optionObj = JSON.parse(optionObj);
          } catch (e) {
            optionObj = {};
          }
        }
        return {
          ...q,
          option: optionObj
        };
      });
      this.answerList = answerList;
      // 同步更新题目总数，以实际加载的题目数为准
      if (this.questions.length > 0) {
        this.subject_count = this.questions.length;
      }
    },
    async getQuestions () {
      this.isLoading = false
      let that = this
      return new Promise((resolve, reject) => {
        uni.request({
          url: this.$store.state.api + 'questions/list',
          method: 'GET',
          data: that.queryData,
          success: (res) => {
            try {
              const rows = res.data && res.data.rows;
              if (rows && Array.isArray(rows) && rows.length > 0) {
                uni.setStorageSync(that.qname, rows);
                that.isLoading = true;
                resolve();
              } else {
                console.error('API返回数据为空:', res.data);
                that.isLoading = true;
                reject(new Error('服务器返回数据为空'));
              }
            } catch (e) {
              console.error('处理题目数据出错:', e);
              reject(e);
            }
          },
          fail: (err) => {
            console.error('请求失败:', err);
            reject(err);
          },
        });
      });
    },
    async again () {
      this.currentAnswer.answerTime = ''
      this.currentAnswer.state = ''
      if (this.currentQuestion.type === 'multiple' || this.currentQuestion.type === 'fill') {
        this.currentAnswer.answer = []
      } else {
        this.currentAnswer.answer = ''
      }

      // 从缓存中删除对应的答题记录
      const cachedAnswerList = uni.getStorageSync('answerList') || [];
      const updatedAnswerList = cachedAnswerList.filter(
        item => item.questionsId !== this.currentQuestion.id
      );
      uni.setStorageSync('answerList', updatedAnswerList);
      this.$store.commit("updateAnswerList", updatedAnswerList);
    }, switchTab (index) {
      this.activeTab = index;
    }, async toggleOption (index) {
      if (this.currentAnswer.answerTime != '' && this.currentQuestion.type !== 'multiple' && this.currentQuestion.type !== 'fill') {
        return
      }
      if (this.currentQuestion.type === 'single' || this.currentQuestion.type === 'judge') {
        this.currentAnswer.questionsId = this.currentQuestion.id
        this.currentAnswer.answerTime = this.currentDate;
        this.currentAnswer.answer = index
        if (index === this.currentQuestion.answer) {
          uni.showToast({
            title: '回答正确',
            icon: 'none'
          });
          this.currentAnswer.state = 1
        } else {
          uni.showToast({
            title: '回答错误',
            icon: 'none'
          });
          this.currentAnswer.state = 0
        }
        //await this.$store.dispatch('addAnswerRecordItem', this.currentAnswer);
      } else if (this.currentQuestion.type === 'multiple' && this.currentAnswer.answerTime == '') {
        // 初始化为数组
        const answerIndex = this.currentAnswer.answer.indexOf(index);
        if (answerIndex === -1) {
          this.currentAnswer.answer.push(index);
        } else {
          this.currentAnswer.answer.splice(answerIndex, 1);
        }
        this.currentAnswer.answer.sort();
      }
    }, prevQuestion () {
      if (this.currentQuestionIndex > 0) {
        this.currentQuestionIndex--;
      }
    }, nextQuestion () {
      if (this.currentQuestionIndex < this.subject_count - 1) {
        this.currentQuestionIndex++;
      }
    }, async checkAnswer () {
      if (this.currentAnswer.answer == '') {
        return uni.showToast({
          title: '请选择答案',
          icon: 'none'
        });
      }
      if (this.currentQuestion.type === 'multiple') {
        let answer = ''
        this.currentAnswer.answer.forEach(x => answer += x)
        if (answer === this.currentQuestion.answer) {
          this.currentAnswer.state = 1
          uni.showToast({
            title: '回答正确',
            icon: 'none'
          });
        } else {
          this.currentAnswer.state = 0
          uni.showToast({
            title: '回答错误',
            icon: 'none'
          });
        }
        this.currentAnswer.answerTime = this.currentDate;
        let obj = { ...this.currentAnswer }
        obj.answer = this.currentAnswer.answer.join('')
        //await this.$store.dispatch('addAnswerRecordItem', obj);
      } else if (this.currentQuestion.type === 'fill') {
        if (this.currentAnswer.answer.length != this.currentQuestion.answer.length) {
          return uni.showToast({
            title: '请输入答案',
            icon: 'none'
          });
        }
        if (this.currentAnswer.answer.every((val, idx) => val === this.currentQuestion.answer[idx])) {
          this.currentAnswer.state = 1
          uni.showToast({
            title: '回答正确',
            icon: 'none'
          });
        } else {
          this.currentAnswer.state = 0
          uni.showToast({
            title: '回答错误',
            icon: 'none'
          });
        }
        this.currentAnswer.answerTime = this.currentDate;
        let obj = { ...this.currentAnswer }
        obj.answer = JSON.stringify(this.currentAnswer.answer)
      }

    }, async toggleFavorite (item) {
      if (this.isQuestionFavorited) {
        this.deleteCollect()
      } else {
        // 保存收藏数据
        this.handleAddCollect()
      }
      await this.loadCollectList()
    },// 获取收藏列表
    async loadCollectList () {
      try {
        const collectList = await this.$store.dispatch('getCollectList');
        this.$store.commit("updatecollectList", collectList)
      } catch (error) {
        uni.showToast({
          title: '获取收藏失败',
          icon: 'none'
        });
      }
    },
    // 添加收藏
    async handleAddCollect () {
      let item = {
        userWxid: this.$store.state.userInfo.user_wxid,
        questionsId: this.currentQuestion.id,
      }
      try {
        await this.$store.dispatch('addCollectItem', item);
        uni.showToast({
          title: '收藏成功',
          icon: 'none'
        });
        // 重新加载列表
        this.loadCollectList();
      } catch (error) {
        uni.showToast({
          title: '收藏失败',
          icon: 'none'
        });
      }
    },
    // 删除收藏
    async handleRemoveCollect (collectId) {
      try {
        await this.$store.dispatch('removeCollectItem', collectId);
        uni.showToast({
          title: '取消收藏成功',
          icon: 'success'
        });
        // 重新加载列表
        this.loadCollectList();
      } catch (error) {
        uni.showToast({
          title: '操作失败',
          icon: 'none'
        });
      }
    }, deleteCollect () {
      let that = this
      const item = this.$store.state.collectList.find(collectItem => collectItem.questionsId === this.currentQuestion.id) || this.currentQuestion;
      uni.showModal({
        title: '提示',
        content: '确定要取消收藏这道题目吗？',
        success: (res) => {
          if (res.confirm) {
            that.handleRemoveCollect(item.id)
          }
        }
      });
    },
    // 删除收藏
    async handleRemoveNote (noteId) {
      try {
        await this.$store.dispatch('removeNoteItem', noteId);
        uni.showToast({
          title: '清空笔记成功',
          icon: 'success'
        });
      } catch (error) {
        uni.showToast({
          title: '清空笔记成功',
          icon: 'none'
        });
      }
    },// 获取回答列表
    async loadAnswerList () {
      try {
        const asList = await this.$store.dispatch('getAnswerRecordList');
        this.$store.commit("updateAnswerList", asList)
        console.log('回答列表:', this.$store.state.answerList);
      } catch (error) {
        uni.showToast({
          title: '获取回答列表失败',
          icon: 'none'
        });
      }
    }, async handleAddTime (item) {

      await this.$store.dispatch('addAnswerTimeItem', item);
      // 重新加载列表并更新当前answerTime
      await this.loadAnswerTime();
      // 更新当前页面的answerTime
      if (this.chapterId) {
        this.answerTime = this.$store.state.answerTimeList.find(answerTimeItem =>
          (answerTimeItem.subjectId == this.subjectId && answerTimeItem.chapterId == this.chapterId)) || '';
      } else if (this.examId) {
        this.answerTime = this.$store.state.answerTimeList.find(answerTimeItem =>
          (answerTimeItem.subjectId == this.subjectId && answerTimeItem.examId == this.examId)) || '';
      } else if (this.practiceId) {
        this.answerTime = this.$store.state.answerTimeList.find(answerTimeItem =>
          (answerTimeItem.subjectId == this.subjectId && answerTimeItem.practiceId == this.practiceId)) || '';
      }

    }, async updateTime (item) {
      try {
        await this.$store.dispatch('updateAnswerTimeItem', item);
        // 重新加载列表并更新当前answerTime
        await this.loadAnswerTime();
        // 更新当前页面的answerTime
        if (this.chapterId) {
          this.answerTime = this.$store.state.answerTimeList.find(answerTimeItem =>
            (answerTimeItem.subjectId == this.subjectId && answerTimeItem.chapterId == this.chapterId)) || '';
        } else if (this.examId) {
          this.answerTime = this.$store.state.answerTimeList.find(answerTimeItem =>
            (answerTimeItem.subjectId == this.subjectId && answerTimeItem.examId == this.examId)) || '';
        } else if (this.practiceId) {
          this.answerTime = this.$store.state.answerTimeList.find(answerTimeItem =>
            (answerTimeItem.subjectId == this.subjectId && answerTimeItem.practiceId == this.practiceId)) || '';
        }
      } catch (error) {
        uni.showToast({
          title: '更新时间失败',
          icon: 'none'
        });
      }
    }, async loadAnswerTime () {
      try {
        let query = {
          userWxid: this.$store.state.userInfo.user_wxid,
        }
        const timeList = await this.$store.dispatch('getAnswerTimeList', query);
        this.$store.commit("updateAnswerTimeList", timeList)
      } catch (error) {
        uni.showToast({
          title: '回答时间列表',
          icon: 'none'
        });
      }
    },

    // 开始答题时间循环检查
    startAnswerTimeLoop () {
      // 如果已经有定时器在运行，先清除
      if (this.answerTimeInterval) {
        clearInterval(this.answerTimeInterval);
      }

      console.log('启动答题时间循环检查，初始answerTime:', this.answerTime);

      // 每60秒累加一次answerTime
      this.answerTimeInterval = setInterval(() => {
        // 累加时间（单位：分钟）
        this.answerTime += 1;
        // 保存到本地缓存
        uni.setStorageSync(this.qname + 'time', this.answerTime);
        console.log('答题时间累加:', this.answerTime);
      }, 60000); // 60秒间隔
    },

    // 停止答题时间循环检查
    stopAnswerTimeLoop () {
      if (this.answerTimeInterval) {
        clearInterval(this.answerTimeInterval);
        this.answerTimeInterval = null;
        // 保存答题时间到本地缓存
        uni.setStorageSync(this.qname + 'time', this.answerTime);
        console.log('答题时间循环检查已停止，已保存到本地缓存:', this.answerTime);
      }
    },

    // 获取题目状态样式类
    getQuestionStatus (item) {
      if (item.state === 1 || item.state === '1') {
        return 'correct';
      } else if (item.state === 0 || item.state === '0') {
        return 'error';
      } else if (!item.answerTime || item.answerTime === '') {
        return 'unanswered';
      }
      return 'unanswered';
    },

    // 跳转到指定题目
    jumpToQuestion (index) {
      this.currentQuestionIndex = index;
      this.activeTab = 0; // 切换到答题页面
    },
    async clearAllAnswers () {
      const result = await uni.showModal({
        title: '提示',
        content: '确定要清空所有答题记录吗？',
        confirmText: '清空',
        cancelText: '取消',
      });

      if (result && result.confirm) {
        try {
          // 1. 获取当前章节/考试/练习的所有题目ID
          const currentQuestionIds = this.questions.map(q => q.id);

          // 2. 从缓存中删除对应的答题记录
          const cachedAnswerList = uni.getStorageSync('answerList') || [];
          const updatedAnswerList = cachedAnswerList.filter(
            item => !currentQuestionIds.includes(item.questionsId)
          );
          uni.setStorageSync('answerList', updatedAnswerList);
          this.$store.commit('updateAnswerList', updatedAnswerList);

          // 3. 重置答题时长
          this.answerTime = 0;
          uni.setStorageSync(this.qname + 'time', 0);

          // 4. 直接重置当前 answerList，无需重新加载题目（题目数据没有变化）
          this.answerList = this.questions.map(q => ({
            userWxid: this.$store.state.userInfo.user_wxid,
            state: '',
            answer: q.type === 'multiple' || q.type === 'fill' ? [] : '',
            questionsId: q.id,
            answerTime: '',
            testId: ''
          }));

          // 5. 重置当前题目索引到第一题
          this.currentQuestionIndex = 0;

          uni.showToast({
            title: '清空成功',
            icon: 'success'
          });
        } catch (err) {
          console.error('清空答题记录失败:', err);
          uni.showToast({
            title: '清空失败，请重试',
            icon: 'none'
          });
        }
      }
    },
    filteredOptions (option) {
      if (!option) return {};
      const result = {};
      Object.keys(option).forEach(key => {
        // 只保留A~Z等选项，过滤掉count等非选项字段
        if (key !== 'count') result[key] = option[key];
      });
      return result;
    },
    // 保存答题记录到缓存（更新而非覆盖）
    saveAnswerListToStorage () {
      // 获取缓存中的答题记录
      const cachedAnswerList = uni.getStorageSync('answerList') || [];

      // 遍历当前页面的答题记录
      this.answerList.forEach(currentItem => {
        // 只保存已作答的记录
        if (currentItem.state === '' || currentItem.answerTime === '') {
          return;
        }

        // 查找缓存中是否已存在该题目的记录
        const existingIndex = cachedAnswerList.findIndex(
          cached => cached.questionsId === currentItem.questionsId
        );

        // 构建要保存的记录
        const recordToSave = {
          ...currentItem,
          recordState: currentItem.state, // 转换 state 为 recordState
          subjectId: this.subjectId,
          chapterId: this.chapterId,
          examId: this.examId,
          practiceId: this.practiceId
        };

        if (existingIndex !== -1) {
          // 存在则更新
          cachedAnswerList[existingIndex] = { ...cachedAnswerList[existingIndex], ...recordToSave };
        } else {
          // 不存在则添加
          cachedAnswerList.push(recordToSave);
        }
      });

      // 保存回缓存
      uni.setStorageSync('answerList', cachedAnswerList);
      // 同步更新 store
      this.$store.commit("updateAnswerList", cachedAnswerList);
    },
  }
};
</script>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
    background-color: white;
    border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {
    margin-bottom: 100rpx;
    .body {
      padding: 20rpx;
      border-radius: 0 0 10rpx 10rpx;
      background-color: white;
      margin-bottom: 20rpx;
      .question-number {
        margin-bottom: 10px;
        color: #666;
      }
      .question-type {
        font-weight: bold;
        margin-bottom: 10px;
      }
      .question {
        font-size: 18px;
        margin-bottom: 20px;
      }
      .options {
        .option {
          margin-top: 30rpx;
          padding: 10px;
          margin-bottom: 10px;
          background-color: #f9f9f9;
          border-radius: 5px;
          cursor: pointer;

          &.selected {
            background-color: #86d7cd;
            color: white;
          }
          &.ansewered {
            background-color: #90ee90;
            color: white;
          }
          &.error {
            background-color: #ff4444 !important;
            color: white;
          }
        }
        .fill-input {
          padding: 10px;
          border-radius: 5px;
          margin-bottom: 10px;
          color: black;
          background-color: #f9f9f9;
          font-size: 28rpx;
          &.error {
            background-color: #ff4444 !important;
            color: white;
          }
          &.ansewered {
            background-color: #90ee90;
            color: white;
          }
        }
      }
      .inputOption {
        margin-top: 20rpx;
      }
      .submit-btn {
        padding: 10px;
        background-color: #23beae;
        color: white;
        text-align: center;
        border-radius: 5px;
        cursor: pointer;
        margin-bottom: 20px;
      }
      .ans {
        display: flex;
        justify-content: space-between;
        background-color: #f9f9f9;
        padding: 20rpx;
        .ansitem {
          display: flex;
          .ansinfo {
            color: red;
            margin-left: 10rpx;
          }
        }
      }
    }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle {
        font-weight: bolder;
      }
      .excontent {
        margin-top: 20rpx;
        text-indent: 2em;
        font-size: 28rpx;
        color: gray;
      }
    }
    .nav-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
      text-align: center;
    }
    .notes {
      width: auto;
      height: 120rpx;
      margin: 20rpx 0;
      padding: 10rpx;
      background-color: #f9f9f9;
      border-radius: 10rpx;
      color: gray;
      font-size: 28rpx;
    }
  }

  .bottom-buttons {
    background-color: white;
    margin-top: 100rpx;
    z-index: 1000;

    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding: 10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .delete-btn {
      padding: 10px 20px;
      border-radius: 8rpx;
      background-color: #dc3545;
      color: white;
      border: none;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }

  // 题目概览页面样式
  .question-overview {
    background-color: white;
    border-radius: 10rpx;
    padding: 20rpx;
    margin-bottom: 30rpx;

    .overview-header {
      margin-bottom: 30rpx;

      .overview-title {
        font-size: 32rpx;
        font-weight: bold;
        color: #333;
        display: block;
        margin-bottom: 20rpx;
      }

      .progress-section {
        margin-bottom: 20rpx;

        .progress-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10rpx;
          font-size: 26rpx;
          color: #666;
        }

        .progress-bar {
          width: 100%;
          height: 16rpx;
          background-color: #e9ecef;
          border-radius: 8rpx;
          overflow: hidden;

          .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #23beae 0%, #28a745 100%);
            transition: width 0.3s ease;
            border-radius: 8rpx;
          }
        }
      }

      .stats {
        display: flex;
        justify-content: space-around;
        background-color: #f8f9fa;
        border-radius: 10rpx;
        padding: 15rpx;

        .stat-item {
          display: flex;
          align-items: center;
          font-size: 26rpx;

          .stat-dot {
            width: 20rpx;
            height: 20rpx;
            border-radius: 50%;
            margin-right: 8rpx;

            &.correct {
              background-color: #28a745;
            }

            &.error {
              background-color: #dc3545;
            }

            &.unanswered {
              background-color: #6c757d;
            }
          }
        }
      }
    }

    .question-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 15rpx;
      justify-content: flex-start;

      .question-item {
        width: calc((100% - 60rpx) / 5);
        height: 80rpx;
        border-radius: 10rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
        position: relative;

        .question-number {
          font-size: 28rpx;
          font-weight: bold;
          color: white;
        }

        &.correct {
          background-color: #28a745;

          &:active {
            background-color: #218838;
            transform: scale(0.95);
          }
        }

        &.error {
          background-color: #dc3545;

          &:active {
            background-color: #c82333;
            transform: scale(0.95);
          }
        }

        &.unanswered {
          background-color: #b4b8bb;

          &:active {
            background-color: #b4b8bb;
            transform: scale(0.95);
          }
        }

        // 当前题目高亮
        &.current {
          z-index: 1;
        }
      }
    }
  }

  .question-overview {
    // ...已有样式...
    .clear-btn {
      margin: 40rpx auto 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 70%;
      height: 80rpx;
      background: linear-gradient(90deg, #dc3545 0%, #ff7675 100%);
      color: #fff;
      font-size: 30rpx;
      font-weight: bold;
      border-radius: 40rpx;
      box-shadow: 0 4rpx 16rpx rgba(220, 53, 69, 0.15);
      cursor: pointer;
      transition: background 0.2s;
      &:active {
        background: #c82333;
      }
    }
  }
}
</style>