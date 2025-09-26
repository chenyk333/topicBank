<template>
  <view class="content"
        :style="{height:bghigth+'px'}">
    <image mode="heightFix"
           src="/static/images/lunbo1.jpg"></image>

    <view class="info">
      <view class="maxtitlei">{{topicinfo.title}}</view>
      <view class="maxtitle">题库介绍</view>
      <view class="introduce">
        {{introduce}}
      </view>
      <view class="maxtitle">题库列表</view>
      <view class="topic"
            v-for="(item, i) in topicinfo.newchaptersViewList"
            :key="i">
        <view class="top">
          <veiw class="title">
            <view class="name">{{item.name}}</view>
          </veiw>
        </view>
      </view>
    </view>

    <!--收藏与下单-->
    <view class="scenic-order">
      <button class="share"
              open-type="share"
              @click="share('WXSceneSession')">
        <view :class="'scenic-order-select-left '+[travel_count === i+1 ? 'scenic-detail-travel-select-item-active':'']">
          <uni-icons type="redo"
                     size="29px"></uni-icons>
          <text class="icon-text">分享</text>
        </view>
      </button>
      <view class="scenic-order-select-right"
            @click="gototickets()">
        <text>立即兑换</text>
        <image class="icon"
               src="/static/images/yuding.png"></image>
      </view>
    </view>

  </view>
</template>

<script>
export default {
  onLoad (options) {
    // 解码URL编码的字符串
    const decodedItem = decodeURIComponent(options.item) || null;
    // 解析JSON字符串
    this.topicinfo = JSON.parse(decodedItem);
  }, onShow () {
    //获取页面高度赋值给this.bghigth
    this.bghigth = uni.getSystemInfoSync().windowHeight

    console.log(this.topicinfo.title)
  }, data () {
    return {
      bghigth: 0,
      introduce: "2025年广西高校教资机考题库，是严格根据2024年考试大纲（机考·闭卷）以及新版教材精心编写而成。自2015～2025年10年广西高校教师资格理论考试复习备考中，师圆教育编写的复习资料，考生几乎人手一套。考点命中率接近100%，无疑，这是最权威、最靠谱、最值得信赖的备考资料。",
      topicinfo: {},
    }
  },
  methods: {
    // 完善分享方法
    share (scene) {
      let routes = getCurrentPages(); // 获取当前打开过的页面路由数组
      let curRoute = routes[routes.length - 1].$page.fullPath // 获取当前页面路由，也就是最后一个打开的页面路由
      uni.share({
        provider: "weixin", //分享服务提供商（即weixin|qq|sinaweibo）
        scene: scene, //场景，可取值参考下面说明。
        type: 0, //分享形式
        href: curRoute, //跳转链接
        title: this.topicinfo.title, //分享内容的标题
        summary: this.topicinfo.introduce, //分享内容的摘要
        imageUrl: this.topicinfo.imgUrl, //图片地址
        success: function (res) {
          this.posters = false; //成功后关闭底部弹框
        },
        fail: function (err) {
          console.log(err)
        }
      });
    }, gototickets () {
      if (this.$store.state.userInfo === '') return uni.navigateTo({
        url: '/subpkg/login/login'
      });
      uni.navigateTo({
        url: '/subpkg/exchange/exchange',
      })
    }
  }
}
</script>

<style lang="scss">
.content {
  background-color: #f0f0f0;
  button::after {
    border: 0;
  }
  .info {
    position: relative;
    top: -50rpx;
    width: 100%;
    background-color: white;
    border-radius: 15rpx;
    padding-bottom: 20rpx;
    .maxtitle {
      margin: 0 20rpx;
      font-size: 36rpx;
      font-weight: bolder;
      padding-top: 20rpx;
    }
    .maxtitlei {
      margin: 0 20rpx;
      font-size: 36rpx;
      font-weight: bolder;
      padding-top: 20rpx;
      color: #f70000;
    }
    .introduce {
      padding: 20rpx;
      color: gray;
      text-indent: 2em;
    }
    .topic {
      margin: 20rpx;
      .top {
        background-color: #23beae;
        padding: 20rpx;
        border-radius: 10rpx;
        justify-content: space-between;
        margin-bottom: 10rpx;
        color: white;
        .icon {
          width: 37rpx;
          height: 37rpx;
          margin-right: 10rpx;
        }
      }
    }
  }

  .scenic-order {
    width: 100%;
    display: flex;
    justify-content: space-around;
    position: fixed;
    bottom: 0;
    background-color: #f5f6f8;
    padding: 10px 0;

    .share {
      border: 0 !important;
      border-radius: 10px;
      background-color: #e7e7e7;
      padding: 0;
      margin: 0;
      line-height: 20px;
    }

    .scenic-order-select-right,
    .scenic-order-select-left {
      width: 120px;
      height: 50px;
      background-color: #e7e7e7;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      .icon-text {
        font-size: 12px;
      }
    }

    .scenic-order-select-left {
      display: flex;
      flex-direction: column;
    }

    .scenic-detail-travel-select-item-active {
      color: red;
    }

    .scenic-order-select-right {
      padding: 0 15px;
      width: 170px;
      background-color: #23beae;
      justify-content: space-between;
      color: white;

      .icon {
        width: 90px;
        height: 40px;
      }
    }
  }
}
</style>
