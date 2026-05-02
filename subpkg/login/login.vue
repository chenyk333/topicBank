<template>
  <!-- 登陆页面 -->
  <view class="content"
        :style="{minHeight: height+'px'}">
    <!--登陆页面的图标-->
    <image class="login-icon"
           src="/static/images/tiku.jpg"></image>

    <view class="title">师圆教育题库</view>

    <view class="description">专注广西高校教资刷题</view>

    <!--登陆按钮-->
    <view class="btn-login"
          @click="wxlogin()">授权登陆</view>

    <!--登陆提示-->
    <view class="tips-text">
      <image class="check"
             src="/static/images/select.png"
             v-if="is_check"
             @click="changeCheck()"></image>
      <image class="check"
             src="/static/images/noSelect.png"
             @click="changeCheck()"
             v-else></image>
      我已经阅读并同意
      <view class="protocol"
            @click="toProtocol()">《用户服务协议》</view>
    </view>

  </view>
</template>

<script>
export default {
  data () {
    return {
      //页面高度
      height: 0,
      //关闭弹出的关键字
      type: 'close',
      //判断是否登陆，0为未登录
      is_check: false
    };
  },
  onLoad () {
    //在页面加载的时候调用uni.getSystemInfoSync获取手机屏幕高度并赋值给height
    this.height = uni.getSystemInfoSync().windowHeight
  }, methods: {
    //微信登录
    wxlogin () {
      let that = this
      let url = this.$store.state.api + 'userinfo/wx-login'

      if (!this.is_check) {
        //提示请先同意用户协议
        return uni.showToast({
          title: '请先同意用户服务协议',
          icon: 'none'
        })
      }

      //提示登录中
      uni.showLoading({
        title: '登录中...'
      })

      //调用用户授权信息接口
      uni.getUserProfile({
        desc: '授权信息',
        success: (res) => {
          uni.login({
            provider: 'weixin',
            success: function (loginRes) {
              if (loginRes.code) {
                // 获取用户信息（可选）
                uni.getUserInfo({
                  provider: 'weixin',
                  success: function (infoRes) {
                    // 发送登录请求
                    uni.request({
                      url: url,
                      method: 'POST',
                      header: {
                        'content-type': 'application/x-www-form-urlencoded'
                      },
                      data: {
                        code: loginRes.code,
                        user_info: JSON.stringify(infoRes.userInfo)
                      },
                      success: function (result) {
                        if (result.data.code === 200) {
                          // 保存用户信息
                          that.$store.commit("updateUserInfo", result.data.data.user_info)

                          // 启动定时器
                          //that.$store.dispatch('startUpdateTimer')

                          that.getExchange()
                          //that.getAnswerTime()
                          // 跳转到主页或其他页面
                          uni.navigateBack({
                            delta: 1
                          });
                          //that.loadAnswerList()
                          uni.showToast({
                            title: '登录成功',
                            icon: 'none'
                          });
                        } else {
                          uni.showToast({
                            title: result.data.msg || '登录失败',
                            icon: 'none'
                          });
                        }
                      },
                      fail: function (error) {
                        uni.showToast({
                          title: '网络请求失败',
                          icon: 'none'
                        });
                      }
                    });
                  },
                  fail: function () {
                    // 用户拒绝授权，仅使用code登录
                    uni.request({
                      url: 'http://your-backend-url/system/userinfo/wx-login',
                      method: 'POST',
                      header: {
                        'content-type': 'application/x-www-form-urlencoded'
                      },
                      data: {
                        code: loginRes.code
                      },
                      success: function (result) {
                        // 处理登录结果
                        if (result.data.code === 200) {
                          uni.setStorageSync('token', result.data.data.token);
                          uni.switchTab({
                            url: '/pages/index/index'
                          });
                        }
                      }
                    });
                  }
                });
              }
            },
            fail: function (error) {
              uni.showToast({
                title: '登录失败',
                icon: 'none'
              });
            }
          });
        }
      })
    },
    changeCheck () {
      this.is_check = !this.is_check
      console.log(this.is_check)
    },
    toProtocol () {
      uni.navigateTo({
        url: '/subpkg/protocol/protocol',
      })
    }, async getExchange () {
      try {
        let query = {
          userWxid: this.$store.state.userInfo.user_wxid,
          code: ''
        }
        const exList = await this.$store.dispatch('getexChangeList', query);
        exList.forEach(item => {
          if (new Date() > new Date(item.validTime)) {
            item.status = '已过期';
          } else {
            item.status = '可用';
          }
        });
        console.log('兑换列表:', exList);
        this.$store.commit("updateexChangeList", exList)
      } catch (error) {
        console.error('获取兑换列表失败:', error);
        uni.showToast({
          title: '获取兑换列表失败',
          icon: 'none'
        });
      }
    }, /* async getAnswerTime () {
      try {
        let query = {
          userWxid: this.$store.state.userInfo.user_wxid,
        }
        const timeList = await this.$store.dispatch('getAnswerTimeList', query);
        console.log('回答时间列表:', timeList);
        this.$store.commit("updateAnswerTimeList", timeList)
      } catch (error) {
        uni.showToast({
          title: '回答时间列表',
          icon: 'none'
        });
      }
    }, */ async loadAnswerList () {
      try {
        const asList = await this.$store.dispatch('getAnswerRecordList');
        this.$store.commit("updateAnswerList", asList)
		uni.setStorageSync('answerList', asList)
      } catch (error) {
        console.error('获取回答列表失败:', error);
        uni.showToast({
          title: '获取回答列表失败',
          icon: 'none'
        });
      }
    },
  },

}
</script>

<style lang="scss">
.content {
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  background-image: linear-gradient(to bottom, #88d2ff, #ffffff);

  .login-icon {
    width: 450rpx;
    height: 450rpx;
    border-radius: 20rpx;
    background-color: white;
    margin-bottom: 20rpx;
  }

  .title {
    font-size: 46rpx;
    font-weight: bold;
    margin-top: 50rpx;
  }

  .description {
    color: gray;
  }

  .btn-login {
    margin: 20rpx;
    width: 80%;
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50rpx;
    background-color: #86d7cd;
    color: white;
    margin-top: 50rpx;
    font-size: 36rpx;
  }

  .tips-text {
    display: flex;
    font-size: 16px;
    color: gray;

    .check {
      margin-right: 10rpx;
      width: 45rpx;
      height: 45rpx;
    }

    .protocol {
      color: #86d7cd;
    }
  }
}
</style>
