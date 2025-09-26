<template>
  <view class="content"
        :style="{minHeight:bghigth+'px'}">
    <view class="title">
      <view class="left">
        <view class="name">广西-{{chapters[subjectId-1].title}}</view>
      </view>
      <view class="rigth"
            @click="toggle('bottom')">
        <image src="/static/images/change.png"
               style="width: 35rpx;height: 35rpx;margin-left: 8rpx;"></image>
      </view>
    </view>

    <view v-if="chapters[subjectId-1] && chapters[subjectId-1].newchaptersViewList.length === 0"
          class="no-data">
      <image class="no-data-image"
             src="/static/images/404.png"
             mode="widthFix"></image>
      暂无数据
    </view>
    <uni-collapse v-else>
      <uni-collapse-item @tap="toAnswer(index)"
                         :title="item.name"
                         v-for="(item, index) in chapters[subjectId-1].newchaptersViewList"
                         :key="index"
                         :show-arrow="false"
                         :open="open"
                         thumb="/static/images/noteba.png"
                         style="margin-bottom: 10px;">
        <view class="topic">
          <progress :percent="item.subjectCount === 0 ? 0 : (item.ansCount / item.subjectCount) * 100"
                    activeColor="#00dfa4"
                    stroke-width="15rpx"
                    border-radius="20" />
          <view class="bottom">
            <view>总题量：{{item.subjectCount}}</view>
            <view>错误：{{item.errorCount}}</view>
            <view>正确：{{item.trueCount}}</view>
            <view>答题时长：{{item.answerTime}}分钟</view>
          </view>
        </view>
      </uni-collapse-item>
    </uni-collapse>

    <uni-popup ref="popup"
               borderRadius="20rpx 20rpx 0 0"
               background-color="#fff">
      <options :subjectId=subjectId
               :list="chapters"
               @ChangesubjectId="handle"
               v-on:closeTC='closeTC()'></options>
    </uni-popup>
  </view>
</template>

<script>
export default {
  data () {
    return {
      subjectId: this.$store.state.subjectId,
      bghigth: 0,
      chapters: [],
      isExchange: false,
      open: true
    };
  }, async onShow () {
    // 获取页面高度赋值给this.bghigth
    this.bghigth = uni.getSystemInfoSync().windowHeight
    this.subjectId = this.$store.state.subjectId
    await this.loadAnswerList()

    this.getChapters()
  }, methods: {
    getChapters () {
      let that = this
      let url = this.$store.state.api + 'subject/list'
      // 请求章节练习数据
      uni.request({
        url: url,
        method: 'GET',
        data: {
          pageNum: 1,
          pageSize: 1000,
          load_type: 'chapters'
        },
        success: (res) => {
          that.chapters = res.data.rows;
          that.chapters.forEach(x => {
            x.newchaptersViewList.forEach(a => {
              if (that.$store.state.answerList.filter(item => (item.subjectId === a.subjectId) && (item.chapterId === a.id)).length != 0) {
                a.trueCount = that.$store.state.answerList.filter(item => (item.subjectId === a.subjectId) && (item.chapterId === a.id) && (item.recordState === 1)).length || 0;
                a.errorCount = that.$store.state.answerList.filter(item => (item.subjectId === a.subjectId) && (item.chapterId === a.id) && (item.recordState === 0)).length || 0;
                a.ansCount = that.$store.state.answerList.filter(item => (item.subjectId === a.subjectId) && (item.chapterId === a.id)).length || 0;
              } else {
                a.trueCount = 0
                a.errorCount = 0
                a.ansCount = 0
              }
              if (that.$store.state.answerTimeList.filter(b => (b.subjectId == a.subjectId) && (b.chapterId == a.id)).length != 0) {
                a.answerTime = Math.round((that.$store.state.answerTimeList.find(answerTimeItem => (answerTimeItem.subjectId == a.subjectId && answerTimeItem.chapterId == a.id)).usertime || 0) * 15 / 60)
              } else {
                a.answerTime = 0
              }

            })
          })
        },
        fail: (err) => {
          console.error('请求失败:', err);
        },
      });
    }, toggle (type) {
      this.type = type
      // open 方法传入参数 等同在 uni-popup 组件上绑定 type属性
      this.$refs.popup.open(type)
    }, async handle (data) {
      this.$store.state.subjectId = data.subjectId
      this.subjectId = data.subjectId;
      //await this.loadAnswerList()
      this.getChapters()
    }, closeTC () {
      this.$refs.popup.close()
    }, toAnswer (index) {
      if (this.$store.state.userInfo === '') return uni.navigateTo({
        url: '/subpkg/login/login'
      });
      const item = this.$store.state.exChangeList.find(item => item.subjectId === this.subjectId && item.status === '可用') || false;
      if (item) {
        this.isExchange = true
      }
      if (this.isExchange) {
        this.isExchange = false
        const chapterData = this.chapters[this.subjectId - 1].newchaptersViewList[index];
        if (!chapterData.subjectCount) {
          return uni.showToast({
            title: '暂无题目',
            icon: 'none'
          });
        }
        uni.navigateTo({
          url: `/subpkg/answer/answer?chapterId=${chapterData.id}&subjectId=${this.subjectId}&subjectCount=${chapterData.subjectCount}`
        });
      } else {
        uni.showToast({
          title: '抱歉，您暂未兑换当前科目',
          icon: 'none'
        });
      }
    }, async loadAnswerList () {
      try {
        uni.showLoading({
          title: '加载中...'
        })
        const asList = await this.$store.dispatch('getAnswerRecordList');
        console.log('回答列表:', asList);
        this.$store.commit("updateAnswerList", asList)
      } catch (error) {
        console.error('获取回答列表失败:', error);
        uni.showToast({
          title: '获取回答列表失败',
          icon: 'none'
        });
      } finally {
        uni.hideLoading();
      }
    },
  }
}
</script>

<style lang="scss">
.content {
  padding: 20rpx;
  .title {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .left {
      display: flex;
      justify-content: center;
      text-align: center;
      height: 50rpx;
      line-height: 50rpx;
      .name {
        font-weight: bold;
        font-size: 30rpx;
      }
    }
    .rigth {
      display: flex;
      font-weight: bold;
      font-size: 30rpx;

      .icon {
        width: 40rpx;
        height: 40rpx;
      }
    }
  }
  .no-data {
    font-size: 32rpx;
    margin-top: 20rpx;
    text-align: center;
    font-weight: bold;
    .no-data-image {
      width: 100%;
    }
  }
  .uni-collapse-item__title-box {
    background-color: #86d7cd;
    height: 70rpx;
    color: white;
    font-weight: bold;
    font-size: 32rpx;
  }
  .topic {
    margin: 15rpx 0;

    .bottom {
      margin-top: 10rpx;
      display: flex;
      color: gray;
      justify-content: space-between;
      font-size: 26rpx;
    }
  }

  // 覆盖折叠面板样式
  ::v-deep .uni-collapse-item {
    // 强制显示内容
    .uni-collapse-item__wrap {
      height: auto !important;
      overflow: visible !important;

      &.is--transition {
        transition: none !important;
      }
    }

    // 隐藏箭头
    .uni-collapse-item__title-arrow {
      display: none !important;
    }

    .uni-collapse-item__wrap-content {
      border-bottom-style: none !important;
    }
  }
}
</style>
