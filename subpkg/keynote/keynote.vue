<template>
  <view class="content"
        :style="{minHeight:bghigth+'px'}">
    <view class="title">
      <view class="left">
        <view class="name">{{subjectList[subjectId-1].title}}</view>
      </view>
      <view class="rigth"
            @click="toggle('bottom')">
        <image src="/static/images/change.png"
               style="width: 35rpx;height: 35rpx;margin-left: 8rpx;"></image>
      </view>
    </view>

    <view v-if="keyinfoList.length === 0"
          class="no-data">
      <image class="no-data-image"
             src="/static/images/404.png"
             mode="widthFix"></image>
      暂无数据
    </view>
    <!-- 关键修改：添加包含 subjectId 的 key -->
    <uni-collapse v-else
                  v-for="(item, i) in keyinfoList"
                  :key="`collapse-${subjectId}-${item.id || i}`">
      <uni-collapse-item titleBorder="none"
                         @tap="handleChange"
                         :disabled="isExchange"
                         :border="false">
        <template v-slot:title>
          <keytitle :name="item.name"
                    :value="item.score"></keytitle>
        </template>
        <view class="bottom">
          <rich-text :nodes="processedContent(item.content)"></rich-text>
        </view>
      </uni-collapse-item>
    </uni-collapse>

    <uni-popup ref="popup"
               borderRadius="20rpx 20rpx 0 0"
               background-color="#fff">
      <options :subjectId=subjectId
               :list="subjectList"
               @ChangesubjectId="handle"
               v-on:closeTC='closeTC()'></options>
    </uni-popup>
  </view>
</template>

<script>
export default {
  data () {
    return {
      subjectId: 1,
      bghigth: 0,
      subjectList: [
        { title: "高等教育心理学", id: 1 },
        { title: "高等教育学", id: 2 },
        { title: "高等教育法规概论", id: 3 },
        { title: "高等学校教师职业道德", id: 4 },
      ],
      keyinfoList: [],
      isExchange: true
    };
  }, onShow () {
    // 获取页面高度赋值给this.bghigth
    this.bghigth = this.$store.state.pheight

    this.handle({
      subjectId: this.subjectId
    })

    this.getKeyinfo()
  }, methods: {
    getKeyinfo () {
      let that = this
      let url = this.$store.state.api + 'keyinfo/list'
      // 请求章节练习数据
      uni.request({
        url: url,
        method: 'GET',
        data: {
          pageNum: 1,
          pageSize: 1000,
          subjectId: this.subjectId,
        },
        success: (res) => {
          that.keyinfoList = res.data.rows;
          that.keyinfoList.forEach(item => {
            item.content = item.content.replace(/<img/g, '<img style="border-radius: 5px;width:100%;"').replace(/\/dev-api/g, 'https://songshu.soojt.com/dev-api')
          })
          // 等待DOM更新后再强制重新渲染
          that.$nextTick(() => {
            setTimeout(() => {
              that.$forceUpdate();
            }, 200); // 增加延迟时间
          });
        },
        fail: (err) => {
          console.error('请求失败:', err);
        },
      });
    }, toggle (type) {
      this.type = type
      // open 方法传入参数 等同在 uni-popup 组件上绑定 type属性
      this.$refs.popup.open(type)
    }, handle (data) {
      // 先清空数据避免显示旧内容
      this.keyinfoList = [];

      // 设置新的subjectId
      this.subjectId = data.subjectId;

      // 等待DOM清空后再设置新的subjectId
      this.$nextTick(() => {
        this.subjectId = data.subjectId;

        // 再等待一个tick后获取数据
        this.$nextTick(() => {
          setTimeout(() => {
            this.getKeyinfo();
            this.isExchange = true;
          }, 100);
        });
      });
    }, closeTC () {
      this.$refs.popup.close()
    }, handleChange () {
      if (this.$store.state.userInfo === '') return uni.navigateTo({
        url: '/subpkg/login/login'
      });
      const item = this.$store.state.exChangeList.find(item => item.subjectId === this.subjectId) || false;

      if (item) {
        this.isExchange = false
      } else {
        this.isExchange = true
        uni.showToast({
          title: '抱歉，您暂未兑换当前科目',
          icon: 'none'
        });
      }
    }
  }, computed: {
    // 处理富文本内容，移除多余空行
    processedContent () {
      return (content) => {
        if (!content) return '';

        return content
          .replace(/<img/g, '<img style="border-radius: 5px;width:100%;"')
          .replace(/\/dev-api/g, 'https://songshu.soojt.com/dev-api')
          // 移除多余的空行和空白段落
          .replace(/<p>\s*<\/p>/g, '')
          .replace(/<p><br\s*\/?><\/p>/g, '')
          .replace(/(<br\s*\/?>){2,}/g, '<br>')
          .replace(/\n\s*\n/g, '\n')
          .replace(/&nbsp;/g, ' ')
          .trim();
      };
    }
  },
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
  .uni-collapse-item__title-wrap {
    margin: 20rpx 0;
    height: 70rpx;
    background-color: #86d7cd;
    line-height: 70rpx;
    color: white;
    border-radius: 10rpx;
    padding: 0 20rpx;
  }
  .topic {
    margin: 8rpx 0;
    .top {
      display: flex;
      align-items: center;
      margin-bottom: 10rpx;
      .icon {
        width: 37rpx;
        height: 37rpx;
        margin-right: 10rpx;
      }
      .quick {
        width: 50rpx;
        height: 50rpx;
      }
      .title {
        font-weight: bold;
        .name {
        }
        .state {
          margin-left: 20rpx;
          background-color: #95efe3;
          border-radius: 10rpx;
          color: white;
          font-size: 24rpx;
          padding: 8rpx;
          font-weight: 200;
        }
      }
    }

    .bottom {
      margin-top: 10rpx;
      display: flex;
      color: gray;
      justify-content: space-between;
      font-size: 26rpx;
    }
  }
}
</style>
