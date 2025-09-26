<template>
  <view class="content"
        :style="{minHeight:bghigth+'px'}">
    <!-- 导航菜单 -->
    <view class="orderType">
      <view class="item"
            :class="[item.id===active?'select':'']"
            v-for="(item,i) in question"
            :key="i"
            @click="orderChange(item.id)">{{ item.name }}</view>
    </view>

    <view class="topic"
          v-for="(item,i) in noteList">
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
                    item.rightAnswer.includes(key) && !item.answer.includes(key) ? 'error' : 'gray',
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
    <!-- 如果用户没有订单则显示以下提示 -->
    <view class="noOrder"
          v-if="noteList.length === 0">
      <image class="icon"
             src="../../static/images/404.png"
             mode="widthFix"></image>
    </view>

  </view>
</template>

<script>
export default {
  data () {
    return {
      bghigth: 0,
      active: 0,
      question: [
        {
          id: 0,
          name: '错题榜'
        }, {
          id: 1,
          name: '我的错题'
        }
      ],
      noteList: []
    };
  }, async onShow () {
    //获取页面高度赋值给this.bghigth
    this.bghigth = uni.getSystemInfoSync().windowHeight
    this.active = 0
    if (this.active) {
      await this.loadAnswerList()
    }
  },
  methods: {
    async orderChange (index) {
      //将active值改成当前传入的index(分类的索引下标)
      this.active = index || 0
      if (this.active == 0) {
        this.noteList = []
      }
      else if (this.active == 1) {
        if (this.$store.state.userInfo === '') return uni.navigateTo({
          url: '/subpkg/login/login'
        });
        await this.loadAnswerList()
      }
    },// 获取回答列表
    async loadAnswerList () {
      try {
        uni.showLoading({
          title: '加载中...'
        })
        let that = this
        const asList = await this.$store.dispatch('getAnswerRecordList', 0);
        asList.forEach(x => {
          const nav = that.$store.state.navigation.find(item => item.id === x.subjectId);
          x.title = nav ? nav.title : '未知科目';
        });
        this.noteList = asList
      } catch (error) {
        console.log(error)
        uni.showToast({
          title: '获取回答列表失败',
          icon: 'none'
        });
      } finally {
        uni.hideLoading();
      }
    }, questionType (type) {
      let typeName = type || '';
      if (typeName === 'single') return '单选题'
      if (typeName === 'multiple') return '多选题'
      if (typeName === 'judge') return '判断题'
      if (typeName === 'fill') return '填空题'
    },
  }
}
</script>

<style lang="scss">
.content {
  background-color: #f0f0f0;
  padding-bottom: 20rpx;
  .orderType {
    margin-top: 20rpx;
    background-color: white;
    display: flex;
    justify-content: space-around;
    padding-bottom: 20rpx;

    .item {
      width: 150rpx;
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
</style>
