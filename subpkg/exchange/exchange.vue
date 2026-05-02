<template>
  <!-- 订单页面 -->
  <view class="content"
        :style="{minHeight: winHeight+'px'}">
    <!-- 顶部搜索区域 -->
    <view class="top">
      <input class="code"
             v-model="code"
             placeholder="请输入兑换码" />
      <view class="btn-login"
            @click="exChange()">立即兑换</view>
    </view>
    <!-- 订单类型 -->
    <view class="orderType">
      <view class="exhistory">兑换记录</view>
      <view v-if="exChangeList.length != 0">
        <view class="exchange-card"
              v-for="(item, index) in exChangeList"
              :key="index">
          <view class="card-header">
            <view class="subject-title">{{item.subjectTitle}}</view>
            <view class="status-tag"
                  :class="item.status === '可用' ? 'active' : 'expired'">{{ item.status }}</view>
          </view>
          <view class="card-body">
            <view class="label">兑换时间：</view>
            <view class="value">{{item.exTime}}</view>
          </view>
          <view class="card-body">
            <view class="label">有效期截止：</view>
            <view class="value">{{item.validTime}}</view>
          </view>
        </view>
      </view>
      <!-- 如果用户没有订单则显示以下提示 -->
      <view class="noOrder"
            v-if="exChangeList.length === 0">
        <image class="icon"
               src="../../static/images/noOrder.png"></image>
        <view class="text">暂无兑换记录</view>
      </view>
    </view>

    <view class="word">
      <view class="title">兑换问题说明</view>
      <view class="title">1.刷题系统有时间限制吗?</view>
      <view class="line">以兑换码实际有效期截止日期为准。</view>
      <view class="title">2.题库是否会更新，什么时候更新?</view>
      <view class="line">是的，题库会持续更新的。如果考试大纲或者教材有变化，我们都会第一时间更新;同时新的题目是自动实时更新到题库的。</view>
      <view class="title">3.下单后多久可以发货，发货后还能退款吗?</view>
      <view class="line">一般在12小时内发货或下单成功后系统自动发货，默认发新版系统，题库/资料属于虚拟商品，发货后不能退款哦，请确认后再购买，如果有特殊要求请联系客服。</view>
    </view>

  </view>

</template>

<script>
export default {
  data () {
    return {
      //手机屏幕高度
      winHeight: 0,
      //用户信息
      userInfo: '',
      exChangeList: [],
      code: '',
      query: {
        userWxid: '',
        code: ''
      },
      endTimeList: []
    };
  },
  //页面加载的时候调用
  onLoad () {
    //获取手机屏幕的高度赋值给winHeight
    this.winHeight = uni.getSystemInfoSync().windowHeight
  },
  //页面显示时调用
  onShow () {
    this.exChangeList = this.$store.state.exChangeList
    this.getExchange()
  }, methods: {
    async getExchange () {
      try {
        this.query.userWxid = this.$store.state.userInfo.user_wxid
        this.query.code = ''
        const exList = await this.$store.dispatch('getexChangeList', this.query);
        exList.forEach(item => {
          item.exTime = this.HandelTime(item.exTime);
          item.validTime = this.HandelTime(item.validTime);
          console.log(item.validTime)
          console.log(new Date())
          if (new Date() > this.parseCustomDate(item.validTime)) {
            item.status = '已过期';
          } else {
            item.status = '可用';
          }
        });
        const uniqueMap = new Map();
        exList.forEach(item => {
          if (!uniqueMap.has(item.subjectTitle)) {
            uniqueMap.set(item.subjectTitle, item);
          } else if (item.status === '可用') {
            uniqueMap.set(item.subjectTitle, item);
          }
        });
        const filteredList = Array.from(uniqueMap.values());
        exList.length = 0;
        exList.push(...filteredList);
        console.log('兑换列表:', exList);
        this.$store.commit("updateexChangeList", exList)
        this.exChangeList = exList
      } catch (error) {
        console.error('获取兑换列表失败:', error);
        uni.showToast({
          title: '获取兑换列表失败',
          icon: 'none'
        });
      }
    },
    async exChange () {
      try {
        this.query.userWxid = ''
        this.query.code = this.code
        const exList = await this.$store.dispatch('getexChangeList', this.query);
        console.log(exList)
        if (exList[0].userWxid) {
          return uni.showToast({
            title: '该兑换码已被使用',
            icon: 'none'
          });
        } else {
          if (this.$store.state.exChangeList.find(item => (item.subjectId === exList[0].subjectId && item.status === '可用'))) {
            return uni.showToast({
              title: '您已兑换过该科目',
              icon: 'none'
            });
          }
          let exItem = {
            id: exList[0].id,
            userWxid: this.$store.state.userInfo.user_wxid,
            subjectId: exList[0].subjectId,
            code: exList[0].code,
            exTime: new Date().toISOString(),
            status: '可用',
            validTime: exList[0].validTime
          }
          await this.$store.dispatch('updateExchangeItem', exItem);
          uni.showToast({
            title: '兑换成功',
            icon: 'none'
          });
          // 重新加载列表
          this.getExchange();
        }

        console.log('查询结果:', exList);
      } catch (error) {
        console.error('获取回答列表失败:', error);
        uni.showToast({
          title: '获取回答列表失败',
          icon: 'none'
        });
      }
    }, HandelTime (time) {
      const date = new Date(time);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hour = String(date.getHours()).padStart(2, '0');
      const minute = String(date.getMinutes()).padStart(2, '0');
      return `${year}年${month}月${day}日 ${hour}时${minute}分`;
    }, parseCustomDate (str) {
      // 例：2025年09月28日 08时00分
      const match = str.match(/(\d{4})年(\d{2})月(\d{2})日 (\d{2})时(\d{2})分/);
      if (match) {
        // 拼接为 2025-09-28T08:00:00
        return new Date(`${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:00`);
      }
      return new Date(str); // 兜底
    }
  }
}
</script>

<style lang="scss">
.content {
  background-color: #f0f0f0;
  padding: 20rpx;

  .top {
    background-color: white;
    padding: 20rpx;
    display: flex;
    flex-direction: column;
    justify-content: center;
    text-align: center;
    border-radius: 10rpx;
    margin-bottom: 20rpx;

    .code {
      padding: 20rpx;
      border: 2rpx solid #d3d3d3;
      border-radius: 10rpx;
      margin-bottom: 15rpx;
    }
    .btn-login {
      margin: 0 auto;
      width: 300rpx;
      height: 80rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50rpx;
      background-color: #86d7cd;
      color: white;
      font-size: 36rpx;
    }
  }

  .orderType {
    background-color: white;
    padding-bottom: 20rpx;
    border-radius: 10rpx;
    padding: 20rpx;
    .exhistory {
      font-weight: bolder;
      text-align: center;
      margin-bottom: 20rpx;
    }
    .exchange-card {
      background: #fff;
      border-radius: 18rpx;
      box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.06);
      margin-bottom: 28rpx;
      padding: 28rpx 24rpx 20rpx 24rpx;
      transition: box-shadow 0.2s;
      position: relative;
      overflow: hidden;
      &:hover {
        box-shadow: 0 8rpx 32rpx rgba(34, 139, 230, 0.12);
      }
      .card-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 18rpx;
        .subject-title {
          font-size: 34rpx;
          font-weight: bold;
          color: #23beae;
          letter-spacing: 1rpx;
        }
        .status-tag {
          padding: 6rpx 22rpx;
          border-radius: 20rpx;
          font-size: 26rpx;
          font-weight: bold;
          color: #fff;
          &.active {
            background: linear-gradient(90deg, #23beae 0%, #28a745 100%);
            box-shadow: 0 2rpx 8rpx rgba(40, 167, 69, 0.08);
          }
          &.expired {
            background: linear-gradient(90deg, #bdbdbd 0%, #ff7675 100%);
            box-shadow: 0 2rpx 8rpx rgba(220, 53, 69, 0.08);
          }
        }
      }
      .card-body {
        display: flex;
        align-items: center;
        .label {
          color: #888;
          font-size: 26rpx;
          margin-right: 10rpx;
        }
        .value {
          color: #333;
          font-size: 28rpx;
        }
      }
    }

    .noOrder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
      top: 30%;

      .icon {
        width: 190rpx;
        height: 160rpx;
      }

      .text {
        margin-top: 20rpx;
        font-size: 34rpx;
        color: gray;
      }
    }
  }

  .word {
    background-color: white;
    padding: 20rpx;
    border-radius: 10rpx;
    margin-top: 30rpx;
    font-size: 28rpx;
    line-height: 40rpx;

    .title {
      margin: 20rpx 0;
      font-weight: bold;
      font-size: 32rpx;
    }

    .line {
      margin-top: 10rpx;
      color: gray;
      text-indent: 2em;
    }
  }
}
</style>
