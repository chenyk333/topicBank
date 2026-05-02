<template>
  <!-- 我的页面 -->
  <view class="content"
        :style="{minHeight:bghigth+'px'}">

    <!-- 头像姓名 -->
    <view @click="toPage(0)">
      <!-- 登陆时显示的用户头像和姓名 -->
      <view class="head"
            v-if="is_denglu">
        <image :src="userInfo.avatar"
               class="headimg" />
        <text class="name"> {{ userInfo.username }} </text>
      </view>

      <!-- 未登陆时显示的用户头像和姓名 -->
      <view class="head"
            v-else>
        <image src="/static/images/noLogin.png"
               class="headimg" />
        <text class="name"> 授权登录 </text>
      </view>
    </view>

	
    <!-- <view class="zhongjian">
      <view class="collect"
            @click="toPage(1)">
        <image class="collectImg"
               src="/static/images/topic.png"></image>
        我的笔记
      </view>

      <view class="collect"
            @click="toPage(2)">
        <image class="collectImg"
               src="/static/images/collect.png"></image>
        <text>我的收藏</text>
      </view>
    </view> -->

    <!-- 我的功能列表 -->
    <view class="gongneng">
      <view class="gn_title"
            open-type="switchTab"
            @click="toPage(2)">
        <image class="icon"
               src="/static/images/collect.png"></image>
        <view>我的收藏</view>
      </view>
      <view class="gn_title"
            open-type="switchTab"
            @click="toPage(3)">
        <image class="icon"
               src="/static/images/error.png"></image>
        <view>我的错题</view>
      </view>
      <view class="gn_title"
            open-type="switchTab"
            @click="toPage(4)">
        <image class="icon"
               src="/static/images/order.png"></image>
        <view>兑换码</view>
      </view>
      <view class="gn_title"
            open-type="switchTab"
            @click="toPage(5)">
        <image class="icon"
               src="/static/images/myInfo.png"></image>
        <view>编辑资料</view>
      </view>
      <view class="gn_title"
            open-type="switchTab"
            @click="toPage(6)">
        <image class="icon"
               src="/static/images/protocol.png"></image>
        <view>用户协议</view>
      </view>
      <view class="gn_title"
            open-type="switchTab"
            @click="toPage(7)">
        <image class="icon"
               src="/static/images/contactUs.png"></image>
        <view>联系我们</view>
      </view>
      <view v-if="is_denglu"
            class="gn_title"
            open-type="switchTab"
            @click="tuichu()">
        <image class="icon"
               src="/static/images/logout.png"></image>
        <view>退出登陆</view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data () {
    return {
      //页面的高度
      bghigth: 0,
      //用户信息
      userInfo: {},
      //是否登陆
      is_denglu: 0,
    };
  },
  //页面显示时调用
  onShow () {
    //获取页面高度赋值给this.bghigth
    this.bghigth = uni.getSystemInfoSync().windowHeight

    //获取登陆后的用户信息赋值给this.userInfo
    this.userInfo = this.$store.state.userInfo

    //如果用户信息为空
    if (this.userInfo === '') {

      //将登陆标识设置为0（未登录）
      this.is_denglu = 0
    } else {

      //否则将登陆标识设置为1（已登录）
      this.is_denglu = 1
    }
  }, methods: {
    //退出登陆的方法
    tuichu () {
      let that = this

      //提示用户是否退出
      uni.showModal({
        title: '提示',
        content: '是否确认退出登陆',
        success (res) {
          //用户点击确认时
          if (res.confirm) {
            that.outLogin()
            //将store的用户信息设置为空对象
            that.$store.commit("updateUserInfo", '')

            //登陆标识改为0（未登录）
            that.is_denglu = 0

            //跳转到首页
            uni.reLaunch({
              url: '/pages/index/index'
            })
          } else {
            console.log('取消')
          }
        }
      })
    },
    toPage (dz) {

      //判断是否登陆，如果未登录则跳转至登陆页
      if (this.is_denglu === 0) return uni.navigateTo({
        url: '/subpkg/login/login'
      });

      //判断传进来的索引值
      switch (dz) {
        case 0: break;
        case 1:
          //索引为1则跳转到我的笔记
          uni.navigateTo({
            url: '/subpkg/mynote/mynote',
          })
          break;
        case 2:
          //索引为2则跳转到我的收藏
          uni.navigateTo({
            url: '/subpkg/collect/collect'
          })
          break;
        case 3:
          //索引为3则跳转到我的错题
          uni.navigateTo({
            url: '/subpkg/myerror/myerror'
          })
          break;
        case 4:
          //索引为4则跳转到我的订单
          uni.navigateTo({
            url: '/subpkg/exchange/exchange'
          })
          break;
        case 5:
          //索引为5则跳转到编辑资料
          uni.navigateTo({
            url: '/subpkg/userInfo/userInfo'
          })
          break;
        case 6:
          //索引为6则跳转到用户协议
          uni.navigateTo({
            url: '/subpkg/protocol/protocol'
          })
          break;
        case 7:
          //索引为6则跳转到联系我们
          uni.navigateTo({
            url: '/subpkg/contactus/contactus'
          })
          break;
      }
    }, outLogin () {
      let api = this.$store.state.api + 'userinfo'
      let userInfo = this.$store.state.userInfo
      userInfo.state = 0
      uni.request({
        url: api,
        method: "PUT",
        data: userInfo//发送用户信息
        , success (res) {
          console.log(res)
        }
      })
    }
  }
}
</script>

<style lang="scss">
.content {
  padding: 20rpx;
  background-color: #f0f0f0;
  box-sizing: border-box;
  .head {
    background-color: #fff;
    border-radius: 10rpx;
    display: flex;
    align-items: center;
    padding: 20rpx 30rpx;
    box-sizing: border-box;

    .headimg {
      box-sizing: border-box;
      width: 150rpx;
      height: 150rpx;
      border-radius: 150rpx;
    }

    .name {
      font-weight: bold;
      margin-left: 30rpx;
      font-size: 36rpx;
    }
  }

  .zhongjian {
    margin-top: 20rpx;
    display: flex;
    font-size: 36rpx;
    justify-content: space-between;

    .collect {
      height: 180rpx;
      background-color: #fff;
      width: 49%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      border-radius: 10rpx;

      .collectImg {
        width: 100rpx;
        height: 100rpx;
      }
    }
  }

  .gongneng {
    background-color: #fff;
    margin-top: 20rpx;
    border-radius: 10rpx;
    font-size: 34rpx;

    .gn_title {
      display: flex;
      border-bottom: 5rpx dotted #f0f0f0;
      padding: 40rpx;

      .icon {
        width: 50rpx;
        height: 50rpx;
        margin-right: 20rpx;
      }
    }

    .gn_title:last-child {
      border: 0;
    }
  }
}
</style>
