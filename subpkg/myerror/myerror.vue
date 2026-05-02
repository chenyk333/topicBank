<template>
  <view class="content"
        :style="{minHeight:bghigth+'px'}">
    <!-- 导航菜单 -->
    <view class="maxtop">
      <view class="orderType">
        <view class="item"
              :class="[item.type===currentType?'select':'']"
              v-for="(item,i) in question"
              :key="i"
              @click="orderChange(item.type)">{{ item.name }}</view>
      </view>

      <view class="topic"
            v-for="(item,i) in answerList"
            v-if="currentType=='all' || currentType==item.type">
        <view class="top">
          <veiw class="title">
            <rich-text :nodes="item.question"></rich-text>
          </veiw>
          <view class="bottom">
            <view class="b-item">题目类型：{{ questionType(item.type) }}</view>
            <!-- 单选题 -->
            <view v-if="item.type === 'single'"
                  v-for="(value, key) in item && item.option"
                  :key="key"
                  class="b-item"
                  :class="[
                    key === item.rightAnswer ? 'selected' : '',
                    key === item.answer && key !== item.rightAnswer ? 'error' : '',
                    key !== item.rightAnswer && key !== item.answer ? 'gray' : ''
                    ]">
              {{ key }}.
              {{ value }}
            </view>
            <!-- 多选题 -->
            <view v-if="item.type === 'multiple'"
                  v-for="(value, key) in item && item.option"
                  :key="key"
                  class="b-item"
                  :class="[item.rightAnswer.includes(key) && item.answer.includes(key) ? 'selected' : '',
                    item.rightAnswer.includes(key) && !item.answer.includes(key) ? 'error' : 'gary',
                    !item.rightAnswer.includes(key) && item.answer.includes(key) ? 'error' : ''
                  ]">
              {{ key }}.
              {{ value }}
            </view>
            <!-- 判断题 -->
            <view class="b-item"
                  v-if="item.type === 'judge'">
              <view class="b-item"
                    :class="[item.rightAnswer === '正确'?'selected':'error']">
                正确
              </view>
              <view class="b-item"
                    :class="[item.rightAnswer === '错误'?'selected':'error']">
                错误
              </view>
            </view>
            <!-- 填空题 -->
            <view v-if="item.type === 'fill'"
                  class="b-item"
                  v-for="n in item.option.count"
                  :key="n">
              <view class="b-item"
                    :class="[item.answer===item.rightAnswer?'selected':'error']">
                {{n+1}}、{{item.answer[n]}}
              </view>
            </view>
            <view class="b-item">正确答案：{{item.rightAnswer}}</view>
            <view class="b-item">解析：{{item.explanation || '暂无解析'}}</view>
            <view class="b-item">是否高频错题：{{item.highFrequency===0?'否':'是'}}</view>
            <view class="b-item">来源于：{{item.title}}</view>
            <!-- <view class="note-actions">
              <view class="delete-btn"
                    @click="deleteCollect(item)">
                <uni-icons type="star-filled"
                           size="18"
                           color="#ffca3e"></uni-icons>
                <view>取消收藏</view>
              </view>
            </view> -->
          </view>
        </view>
      </view>
      <!-- 如果用户没有错题则显示以下提示 -->
      <view class="noOrder"
            v-if="answerList.filter(item => currentType === 'all' || currentType === item.type).length === 0">
        <image class="icon"
               src="../../static/images/404.png"
               mode="widthFix"></image>
      </view>

    </view>

  </view>
</template>

<script>
export default {
  data () {
    return {
      bghigth: 0,
      currentType: 'all',
      question: [
        {
          id: 0,
          name: '全部',
          type: 'all'
        }, {
          id: 1,
          name: '单选题',
          type: 'single'
        }, {
          id: 2,
          name: '多选题',
          type: 'multiple'
        }, {
          id: 3,
          name: '判断题',
          type: 'judge'
        }, {
          id: 4,
          name: '填空题',
          type: 'fill'
        },
      ],
      answerList: [],
    };
  }, async onShow () {
    //获取页面高度赋值给this.bghigth
    this.bghigth = uni.getSystemInfoSync().windowHeight
    await this.loadAnswerList();
  },
  methods: {
    // 获取回答列表
    async loadAnswerList () {
      try {
        uni.showLoading({
          title: '加载中...'
        })
        let that = this
        // 从本地存储获取答题记录
        const asList = uni.getStorageSync('answerList') || [];
        console.log('本地答题记录:', asList)

        // 过滤出错题（state === 0 或 recordState === 0 表示答错）
        const errorList = asList.filter(item => item.state === 0 || item.recordState === 0);

        if (errorList.length === 0) {
          this.answerList = [];
          return;
        }

        // 合并答题记录和本地题目详情
        const mergedList = errorList.map(record => {
          // 根据记录中的信息构建题目存储键名
          const question = this.getQuestionFromLocal(record);

          if (question) {
            // 处理 option 字段
            let option = question.option;
            if (typeof option === 'string') {
              try {
                option = JSON.parse(option);
              } catch (e) {
                option = {};
              }
            }

            // 处理正确答案（多选题和填空题）
            let rightAnswer = question.answer;
            if (question.type === 'multiple' && typeof rightAnswer === 'string') {
              rightAnswer = rightAnswer.split('');
            } else if (question.type === 'fill' && typeof rightAnswer === 'string') {
              try {
                rightAnswer = JSON.parse(rightAnswer);
              } catch (e) {
                rightAnswer = [];
              }
            }

            // 处理用户答案（多选题和填空题）
            let userAnswer = record.answer;
            if (question.type === 'multiple' && typeof userAnswer === 'string') {
              userAnswer = userAnswer.split('');
            } else if (question.type === 'fill' && typeof userAnswer === 'string') {
              try {
                userAnswer = JSON.parse(userAnswer);
              } catch (e) {
                userAnswer = [];
              }
            }

            const nav = that.$store.state.navigation.find(item => item.id == record.subjectId);

            return {
              ...question,
              option: option,
              rightAnswer: rightAnswer,      // 正确答案
              answer: userAnswer,             // 用户的错误答案
              title: nav ? nav.title : '未知科目',
              subjectId: record.subjectId,
              answerTime: record.answerTime
            };
          }
          return null;
        }).filter(item => item !== null);

        this.answerList = mergedList;
      } catch (error) {
        console.error('获取错题列表失败:', error);
        uni.showToast({
          title: '获取回答列表失败',
          icon: 'none'
        });
      } finally {
        uni.hideLoading();
      }
    },

    // 从本地存储获取题目详情
    getQuestionFromLocal (record) {
      const { questionsId, subjectId, chapterId, examId, practiceId } = record;

      // 构建可能的存储键名
      const possibleKeys = [];

      if (chapterId) {
        possibleKeys.push(`questionsChapter${chapterId}${subjectId}`);
      }
      if (examId) {
        possibleKeys.push(`questionsExam${examId}${subjectId}`);
      }
      if (practiceId) {
        possibleKeys.push(`questionsPractice${practiceId}${subjectId}`);
      }

      // 遍历所有可能的键名查找题目
      for (const key of possibleKeys) {
        const questions = uni.getStorageSync(key) || [];
        const question = questions.find(q => q.id === questionsId);
        if (question) {
          return question;
        }
      }

      // 如果以上都找不到，尝试遍历所有本地存储查找
      return this.searchQuestionInAllStorage(questionsId);
    },

    // 在所有本地存储中搜索题目
    searchQuestionInAllStorage (questionsId) {
      try {
        const res = uni.getStorageInfoSync();
        const keys = res.keys || [];

        // 过滤出题目相关的存储键
        const questionKeys = keys.filter(key =>
          key.startsWith('questionsChapter') ||
          key.startsWith('questionsExam') ||
          key.startsWith('questionsPractice')
        );

        for (const key of questionKeys) {
          const questions = uni.getStorageSync(key) || [];
          const question = questions.find(q => q.id === questionsId);
          if (question) {
            return question;
          }
        }
      } catch (e) {
        console.error('搜索本地题目失败:', e);
      }
      return null;
    }, questionType (type) {
      let typeName = type || '';
      if (typeName === 'single') return '单选题'
      if (typeName === 'multiple') return '多选题'
      if (typeName === 'judge') return '判断题'
      if (typeName === 'fill') return '填空题'
    }, orderChange (type) {
      this.currentType = type
    }
  }
}
</script>

<style lang="scss">
.content {
  background-color: #f0f0f0;
  padding-bottom: 20rpx;
  .maxtop {
    .orderType {
      margin-top: 20rpx;
      background-color: white;
      display: flex;
      justify-content: space-around;
      padding-bottom: 20rpx;

      .item {
        width: 15%;
        height: 50rpx;
        text-align: center;
        color: gray;
      }
      .select {
        border-bottom: #86d7cd 5rpx solid;
        color: #86d7cd;
      }
    }
    .topic {
      margin: 20rpx;
      padding: 20rpx;
      background-color: white;
      border-radius: 10rpx;
      display: flex;
      .top {
        width: 100%;
        margin-bottom: 10rpx;
        .icon {
          width: 35rpx;
          height: 35rpx;
          margin-right: 10rpx;
        }
        .title {
          display: flex;
          align-items: center;
        }
      }

      .quick {
        width: 100rpx;
        height: 100rpx;
      }

      .bottom {
        margin-top: 10rpx;
        color: gray;
        font-size: 26rpx;
        flex-direction: column;

        .b-item {
          margin-top: 20rpx;
          &.selected {
            background-color: #86d7cd;
            color: white;
            padding: 10rpx;
            border-radius: 10rpx;
          }
          &.gray {
            background-color: #f0f0f0;
            color: black;
            padding: 10rpx;
            border-radius: 10rpx;
          }

          &.error {
            color: white;
            padding: 10rpx;
            border-radius: 10rpx;
            background-color: #dc3545;
          }
        }
        .note-actions {
          display: flex;
          justify-content: center;
          gap: 20rpx;
          margin-top: 20rpx;
        }

        .delete-btn {
          padding: 15rpx;
          border-radius: 8rpx;
          background-color: #dc3545;
          color: white;
          font-size: 26rpx;
          border: none;
          display: flex;
          justify-content: center;
        }
      }
    }

    .noOrder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      margin-top: 50rpx;

      .text {
        margin-top: 20rpx;
        font-size: 34rpx;
        color: gray;
      }
    }
  }
}
</style>
