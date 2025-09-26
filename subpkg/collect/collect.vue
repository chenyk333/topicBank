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
            v-for="(item,i) in collectList"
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
                  :class="[key === item.answer?'selected':'gray']">
              {{ key }}.
              {{ value }}
            </view>
            <!-- 多选题 -->
            <view v-if="item.type === 'multiple'"
                  v-for="(value, key) in item && item.option"
                  :key="key"
                  class="b-item"
                  :class="[item.answer.includes(key)?'selected':'gray']">
              {{ key }}.
              {{ value }}
            </view>
            <!-- 判断题 -->
            <view class="b-item"
                  v-if="item.type === 'judge'">
              <view class="b-item"
                    :class="[item.answer==='正确'?'selected':'gray']">
                正确
              </view>
              <view class="b-item"
                    :class="[item.answer==='错误'?'selected':'gray']">
                错误
              </view>
            </view>
            <!-- 填空题 -->
            <view v-if="item.type === 'fill'"
                  class="b-item"
                  v-for="n in item.option.count"
                  :key="n">
              <view class="b-item"
                    :class="[item.answer?'selected':'']">
                {{n+1}}、{{item.answer[n]}}
              </view>
            </view>
            <view class="b-item">正确答案：{{item.answer}}</view>
            <view class="b-item">解析：{{item.explanation || '暂无解析'}}</view>
            <view class="b-item">是否高频错题：{{item.highFrequency===0?'否':'是'}}</view>
            <view class="b-item">来源于：{{item.title}}</view>
            <view class="note-actions">
              <view class="delete-btn"
                    @click="deleteCollect(item)">
                <uni-icons type="star-filled"
                           size="18"
                           color="#ffca3e"></uni-icons>
                <view>取消收藏</view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <!-- 如果用户没有订单则显示以下提示 -->
      <view class="noOrder"
            v-if="collectList.filter(item => currentType === 'all' || currentType === item.type).length === 0">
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
      collectList: []
    };
  }, async onShow () {
    //获取页面高度赋值给this.bghigth
    this.bghigth = uni.getSystemInfoSync().windowHeight
    await this.getCollect();
    this.collectList = this.$store.state.collectList
  },
  methods: {
    async getCollect () {
      try {
        uni.showLoading({
          title: '加载中...'
        })
        const collectList = await this.$store.dispatch('getCollectList');
        console.log('收藏列表:', collectList);
        this.$store.commit("updatecollectList", collectList)
        this.collectList = collectList
      } catch (error) {
        console.error('获取收藏失败:', error);
        uni.showToast({
          title: '获取收藏失败',
          icon: 'none'
        });
      } finally {
        uni.hideLoading();
      }
    }, async handleRemoveCollect (collectId) {
      try {
        await this.$store.dispatch('removeCollectItem', collectId);
        uni.showToast({
          title: '取消收藏成功',
          icon: 'success'
        });
        // 重新加载列表
        await this.getCollect();
      } catch (error) {
        console.error('删除收藏失败:', error);
        uni.showToast({
          title: '操作失败',
          icon: 'none'
        });
      }
      this.getCollect();
    }, questionType (type) {
      let typeName = type || '';
      if (typeName === 'single') return '单选题'
      if (typeName === 'multiple') return '多选题'
      if (typeName === 'judge') return '判断题'
      if (typeName === 'fill') return '填空题'
    }, orderChange (type) {
      this.currentType = type
    }, deleteCollect (item) {
      let that = this
      uni.showModal({
        title: '提示',
        content: '确定要取消收藏这道题目吗？',
        success: (res) => {
          if (res.confirm) {
            that.handleRemoveCollect(item.id)
          }
        }
      });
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
