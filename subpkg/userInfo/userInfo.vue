<template>
  <!-- 个人信息页面 -->
  <view class="content"
        :style="{minHeight: bghigth+'px'}">

    <!-- 显示头像图片 -->
    <view class="head"
          @click="changeTx()">
      <image :src="userInfo.avatar"
             class="headimg"></image>
    </view>

    <!-- 显示昵称 -->
    <view class="item">
      <text class="text">昵称</text>
      <input class="inputText"
             placeholder="请输入昵称"
             v-model="userInfo.username" />
    </view>

    <!-- 显示性别 -->
    <view class="item">
      <text class="text">性别</text>
      <picker mode="selector"
              :range="sex"
              :value="userInfo.sex"
              @change="changeSex">
        <view class="inputText">
          {{ sex[userInfo.sex] || '请选择' }}
        </view>
      </picker>
    </view>

    <!-- 提交按钮 -->
    <view class="submit"
          @click="submit()">更新资料</view>
  </view>
</template>

<script>
export default {
  data () {
    return {
      //用户信息
      userInfo: {},
      //页面高度
      bghigth: 0,
      //性别
      sex: ['男', '女'],
    };
  },
  //页面加载时调用
  onShow () {
    //获取手机屏幕高度赋值给this.bghigth
    this.bghigth = uni.getSystemInfoSync().windowHeight

    //获取登陆后的用户信息赋值给this.userInfo
    this.userInfo = this.$store.state.userInfo

  },
  methods: {
    //改变性别
    changeSex (e) {
      this.userInfo.sex = e.detail.value;
    },
    //改变头像
    async changeTx () {
      const that = this;

      try {
        // 选择图片
        const chooseRes = await uni.chooseImage({
          count: 1,
          sizeType: ['compressed'],
          sourceType: ['album', 'camera']
        });

        const tempFilePaths = chooseRes.tempFilePaths;

        // 使用自定义方法上传
        const uploadRes = await this.uploadFileWithPut(tempFilePaths[0]);
        let data = uploadRes.data;

        // 如果是字符串，尝试解析为 JSON
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data);
          } catch (error) {
            console.error('Failed to parse response as JSON:', error);
            return null;
          }
        }
        console.log('上传成功:', uploadRes);
        this.userInfo.avatar = this.$store.state.imgApi + data.fileName
        this.$store.commit('updateUserInfo', this.userInfo)

      } catch (error) {
        console.error('操作失败:', error);
        uni.showToast({
          title: '上传失败',
          icon: 'none'
        });
      }
    }, submit () {

      let that = this
      let api = this.$store.state.api + 'userinfo'

      //调用this.uploadInfo传入api和用户头像还有用户信息
      this.uploadInfo(api, that.userInfo.avatar, that.userInfo)
    }, uploadInfo (api, filePath, userInfo) {

      let that = this
      console.log(userInfo)
      //则发送网络请求
      return uni.request({
        url: api,
        method: "PUT",
        data: userInfo,//发送用户信息
        success (res) {
          console.log(res)
          //获取请求结果，将新获取的用户信息和服务器返回的消息传入this.getSuccess方法
          that.getSuccess(res.data.data, res.data.msg)
        }
      })
    },
    //接收更改后的用户信息和msg
    getSuccess (data, msg) {
      //将新的用户信息赋值给this.userinfo
      this.$store.commit('updateUserInfo', this.userInfo)
      this.userInfo = this.$store.state.userInfo

      //弹出后端返回的消息
      uni.showToast({
        title: msg,
        icon: 'success'
      })

      //1.2秒后跳转到我的页面
      setTimeout(() => {
        uni.switchTab({
          url: '/pages/my/my'
        })
      }, 1200)
    }, uploadFileWithPut (filePath) {
      return new Promise((resolve, reject) => {
        uni.uploadFile({
          url: this.$store.state.imgApi + '/common/upload',
          filePath: filePath,
          name: 'file',
          success: (uploadRes) => {
            resolve(uploadRes);
          },
          fail: (error) => {
            reject(error);
          }
        });
      });
    }
  }
}
</script>

<style lang="scss">
.content {
  box-sizing: border-box;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  line-height: 70rpx;
  background-image: linear-gradient(to bottom, #88d2ff, #ffffff);

  .head {
    margin: 50rpx 0 20rpx 0;
    display: flex;
    align-items: center;
    justify-content: center;

    .headimg {
      width: 300rpx;
      height: 300rpx;
      border-radius: 200rpx;
      background-color: #86d7cd;
    }
  }

  .item {
    margin-top: 20rpx;
    display: flex;
    border-bottom: 5rpx dotted #f0f0f0;
    padding-bottom: 20rpx;
    align-items: center;

    .text {
      font-weight: bold;
      width: 100rpx;
    }

    .inputText {
      margin-left: 50rpx;
      text-align: left;
      color: gray;
    }

    picker {
      .check-el {
        display: flex;
        flex-direction: column;
        line-height: 35rpx;

        .tishi {
          font-size: 26rpx;
          color: #808080;
        }
      }
    }
  }

  .submit {
    text-align: center;
    border-radius: 50rpx;
    background-color: #86d7cd;
    color: white;
    margin-top: 50rpx;
    font-size: 36rpx;
    padding: 12rpx 0;
  }
}
</style>
