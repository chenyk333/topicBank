<template>
  <view class="content"
        :style="{minHeight:bghigth+'px'}">
    <view class="title">
      <view class="left">
        <view class="name">广西-{{chapters[subjectId-1] ? chapters[subjectId-1].title : ''}}</view>
      </view>
      <view class="rigth"
            @click="toggle('bottom')">
        <image src="/static/images/change.png"
               style="width: 35rpx;height: 35rpx;margin-left: 8rpx;"></image>
      </view>
    </view>

    <view v-if="!chapters[subjectId-1] || chapters[subjectId-1].newchaptersViewList.length === 0"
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
  }, async onPullDownRefresh () {
    try {
      // 重新请求数据
      await this.getChapters();
      // 更新本地数据
      this.chapters = uni.getStorageSync("chapterList") || [];
      if (this.$store.state.userInfo !== '') {
        this.loadAnswerList();
      }
      // 重新统计题目
      this.countQuestion();
    } finally {
      // 停止下拉刷新动画
      uni.stopPullDownRefresh();
    }
  }, async onShow () {
    // 获取页面高度赋值给this.bghigth
    this.bghigth = uni.getSystemInfoSync().windowHeight
    this.subjectId = this.$store.state.subjectId

    uni.showLoading({ title: '加载中...' })
    try {
      // 并行加载章节数据和答题记录
      await Promise.all([
        this.getStorage(),
      ])
      if (this.$store.state.userInfo !== '') {
        this.loadAnswerList()
      }
    } finally {
      // 最后统计题目
      this.countQuestion()
      uni.hideLoading()
    }

  }, methods: {
    async getStorage () {
      const cachedChapters = uni.getStorageSync("chapterList");
      if (!cachedChapters || !Array.isArray(cachedChapters) || cachedChapters.length === 0) {
        await this.getChapters()
      }
      this.chapters = uni.getStorageSync("chapterList") || [];
    },
    countQuestion () {
      // 确保 chapters 是数组
      if (!Array.isArray(this.chapters) || this.chapters.length === 0) {
        return;
      }

      // 深拷贝一份数据进行修改
      const updatedChapters = JSON.parse(JSON.stringify(this.chapters));

      // 未登录时，答题记录为空数组；已登录时从缓存读取
      let answerList = [];
      let answerTimeList = [];
      if (this.$store.state.userInfo !== '') {
        answerList = uni.getStorageSync("answerList") || [];
        answerTimeList = this.$store.state.answerTimeList || [];
      }

      updatedChapters.forEach(chapter => {
        if (!chapter.newchaptersViewList) return;
        chapter.newchaptersViewList.forEach(item => {
          // 获取当前章节的答题记录
          const answerRecords = answerList.filter(
            record => record.subjectId == item.subjectId && record.chapterId == item.id
          );

          // 统计答题情况
          if (answerRecords.length > 0 && item.subjectCount !== 0) {
            item.trueCount = answerRecords.filter(record => record.recordState === 1).length || 0;
            item.errorCount = answerRecords.filter(record => record.recordState === 0).length || 0;
            item.ansCount = answerRecords.length || 0;
          } else {
            item.trueCount = 0;
            item.errorCount = 0;
            item.ansCount = 0;
          }

          // 计算答题时长
          item.answerTime = uni.getStorageSync('questionsChapter' + item.id + item.subjectId + 'time') || 0
        });
      });

      // 重新赋值触发响应式更新
      this.chapters = updatedChapters;
    },
    getChapters () {
      return new Promise((resolve, reject) => {
        let url = this.$store.state.api + 'subject/list'
        // 请求章节练习数据
        uni.request({
          url: url,
          method: 'GET',
          data: {
            pageNum: 1,
            pageSize: 1000,
            load_type: 'chapters',
          },
          success: (res) => {
            uni.setStorageSync("chapterList", res.data.rows);
            resolve(res.data.rows)
          },
          fail: (err) => {
            console.error('请求失败:', err);
            reject(err)
          },
        });
      });
    }, toggle (type) {
      this.type = type
      // open 方法传入参数 等同在 uni-popup 组件上绑定 type属性
      this.$refs.popup.open(type)
    }, async handle (data) {
      this.$store.state.subjectId = data.subjectId
      this.subjectId = data.subjectId;
      this.countQuestion()
    }, closeTC () {
      this.$refs.popup.close()
    }, toAnswer (index) {
      if (this.$store.state.userInfo === '') return uni.navigateTo({
        url: '/subpkg/login/login'
      });
      const item = this.$store.state.exChangeList
        .filter(item => item.subjectId === this.subjectId)
        .sort((a, b) => new Date(b.validTime) - new Date(a.validTime))[0] || false;
      console.log('item:', item);
      console.log('exChangeList:', this.$store.state.exChangeList);
      if (item.status === '可用') {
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
      } else if (item.status === '已过期') {
        return uni.showToast({
          title: '抱歉，您的兑换已过期，请重新兑换',
          icon: 'none'
        });
      } else {
        uni.showToast({
          title: '抱歉，您暂未兑换当前科目',
          icon: 'none'
        });
      }
    }, loadAnswerList () {
      // 从缓存读取答题记录并更新到 store
      const cachedAnswerList = uni.getStorageSync('answerList') || [];
      this.$store.commit("updateAnswerList", cachedAnswerList)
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
