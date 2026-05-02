<template>
  <view class="content">
    <view class="topWall">
    </view>

    <!-- 顶部轮播图区域 -->
    <swiper class="lunbo"
            autoplay
            interval=2000>
      <!-- 循环推荐数组 -->
      <swiper-item class="item"
                   v-for="(item,i) in 2"
                   :key="i">
        <!-- 图片 -->
        <image class="topimg"
               mode="aspectFill"
               src="/static/images/bkimg.jpg" />
      </swiper-item>
    </swiper>

    <view class="notice"
          @click="toIntroduce()">
      <image class="icon"
             src="/static/images/notice.png"></image>
      <view class="text">广西高校教资刷题小程序-师圆教育题库使用介绍</view>
    </view>

    <view class="days">
      <view class="position">
        <view class="left">
          <image src="/static/images/postion.png"
                 style="width: 40rpx;height: 40rpx;"></image>
          <view>教资理论考试</view>
        </view>

        <view class="rigth"
              @click="toggle('bottom')">
          <view>{{navigation[subjectId-1].title}}</view>
          <image src="/static/images/change.png"
                 style="width: 35rpx;height: 35rpx;margin-left: 8rpx;"></image>
        </view>
      </view>

      <view class="time">
        <image class="dayimg"
               src="/static/images/time.png"></image>
        <view class="daytext">距离考试还有{{examDay || 0}}天</view>
      </view>

    </view>

    <view class="cen">
      <view class="info"
            @click="toPage(0)">
        <image class="top"
               src="/static/images/keynote.png"></image>
        <view class="bottom"><view>小8本</view>考点精析</view>
      </view>
      <view class="info"
            @click="toPage(1)">
        <image class="top"
               src="/static/images/practice.png"></image>
        <view class="bottom"><view>小8本</view>章节练习</view>
      </view>
      <view class="info"
            @click="toPage(2)">
        <image class="top"
               src="/static/images/errorTopic.png"></image>
        <view class="bottom"><view>小8本</view>历年真题</view>
      </view>
      <!-- <view class="info"
            @click="toPage(4)">
        <image class="top"
               src="/static/images/lastTopics.png"></image>
        <view class="bottom">历年真题</view>
      </view> -->

      <!-- <view class="info"
            @click="toPage(5)">
        <image class="top"
               src="/static/images/menber.png"></image>
        <view class="bottom">狂背四套卷</view>
      </view> -->
    </view>
	<view class="cen" style="border-top: 2px solid #ebebeb;">
		<view class="info" style="margin: 0 auto;"
			  @click="toPage(3)">
		  <image class="top"
				 src="/static/images/mynote.png"></image>
		  <view class="bottom">四套卷</view>
		</view>
	</view>

    <!-- <view class="recommend">
      <image src="/static/images/recommend.png"
             class="re_icon"></image>
      <view class="re_title">推荐题库</view>
    </view> -->

    <!-- 课程列表 -->
    <!-- <view class="scenicList">
      <view class="scenic"
            v-for="(item,i) in chapters"
            @click="toInfo(item)">
        
        <image class="scenic-img"
               :src="item.imgUrl"
               mode="aspectFill"></image>
        
        <view class="scenic-title">
          <view>{{ item.title }}</view>
          <view class="price">
            
            <image class="icon"
                   src="/static/images/推荐.png"></image>
            <view class="buy">
              查看详情
            </view>
          </view>
        </view>
      </view>
    </view> -->

    <uni-popup ref="popup"
               borderRadius="20rpx 20rpx 0 0"
               background-color="#fff">
      <options :subjectId=subjectId
               :list="navigation"
               @ChangesubjectId="handle"
               v-on:closeTC='closeTC()'></options>
    </uni-popup>
  </view>
</template>

<script>
export default {
  data () {
    return {
      pwidth: 0,
      pheight: 0,
      subjectId: 1,
      navigation: this.$store.state.navigation,
      examDay: 0,
      course: [
        {
          id: '1',
          imgUrl: "/static/images/lunbo1.jpg",
          introduce: "自2015～2023年9年内广西高校教师资格理论考试复习备考中，师圆教育编写的复习资料，考生几乎人手一套。考点命中率100%，无疑，这是最权威、最靠谱、最值得信赖的备考资料。",
          title: '广西-高等心理教育',
        },
        {
          id: '1',
          imgUrl: "/static/images/lunbo1.jpg",
          introduce: "自2015～2023年9年内广西高校教师资格理论考试复习备考中，师圆教育编写的复习资料，考生几乎人手一套。考点命中率100%，无疑，这是最权威、最靠谱、最值得信赖的备考资料。",
          title: '广西-高等心理教育',
        }
      ],
      chapters: []
    }
  }, onLoad() {
  	this.subjectId = this.$store.state.subjectId
  	this.getExamTime()
  }, onShow () {
    //获取当前手机屏幕的宽度赋值给this.imgwidth
    this.pwidth = uni.getSystemInfoSync().screenWidth

    //获取当前手机屏幕的高度赋值给this.winHeight
    this.pheight = uni.getSystemInfoSync().windowHeight
    //this.getChapters()
  }, methods: {
    getExamTime () {
      let that = this;
      let url = this.$store.state.api + 'examtime/list'
      uni.request({
        url: url,
        method: 'GET',
        data: {
          pageNum: 1,
          pageSize: 10000,
        },
        success: (res) => {
          that.examDay = that.calculateDaysToNearestExam(res.data.rows);
        },
        fail: (err) => {
          console.error('请求失败:', err);
        },
      });
    }, calculateDaysToNearestExam (examList) {
      if (!examList || examList.length === 0) return null;

      const now = new Date();
      let nearestDays = null;

      examList.forEach(exam => {
        if (exam.startTime) {
          const examDate = new Date(exam.startTime);
          const diffTime = examDate.getTime() - now.getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          // 只考虑未来的考试
          if (diffDays >= 0) {
            if (nearestDays === null || diffDays < nearestDays) {
              nearestDays = diffDays;
            }
          }
        }
      });
      return nearestDays;
    },
    closeTC () {
      this.$refs.popup.close()
    },
    toIntroduce () {
      uni.navigateTo({
        url: '/subpkg/introduce/introduce',
      })
    },
    toInfo (item) {
      uni.navigateTo({
        url: `/subpkg/topicinfo/topicinfo?item=${encodeURIComponent(JSON.stringify(item))}`
      });
    },
    //打开订单详情弹窗
    toggle (type) {
      this.subjectId = this.$store.state.subjectId
      this.type = type
      // open 方法传入参数 等同在 uni-popup 组件上绑定 type属性
      this.$refs.popup.open(type)
    },
    handle (data) {
      this.$store.state.subjectId = data.subjectId
      this.subjectId = data.subjectId
    },
    toPage (num) {

      //判断传进来的索引值
      switch (num) {
        case 0:
          //索引为3则跳转到考点精析
          uni.navigateTo({
            url: '/subpkg/keynote/keynote'
          })
          break;
        case 1:
          //索引为1则跳转到章节练习
          uni.navigateTo({
            url: '/subpkg/practice/practice',
          })
          break;
        case 2:
          //索引为1则跳转到高频错题
          uni.navigateTo({
            url: '/subpkg/lastyear/lastyear',
          })
          break;
        case 3:
          //索引为5则跳转到我的笔记
          uni.navigateTo({
            url: '/subpkg/memory/memory'
          })
          break;
        case 4:
          //索引为2则跳转到历年真题
          /**
          uni.navigateTo({
            url: '/subpkg/lastyear/lastyear'
          })
          */
          uni.showToast({
            title: '暂未开放',
            icon: 'none'
          });
          break;
        case 5:
          //索引为4则跳转到狂背四件套
          /**
          uni.navigateTo({
            url: '/subpkg/memory/memory'
          })
          */
          uni.showToast({
            title: '暂未开放',
            icon: 'none'
          });
          break;
      }
    }, getChapters () {
      let that = this
      let url = this.$store.state.api + 'subject/list'
      // 请求机考题库数据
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
            if (x.title === '高等教育心理学') {
              x.imgUrl = '/static/images/gdjyxlx.png'
            } else if (x.title === '高等教育学') {
              x.imgUrl = '/static/images/gdjyx.png'
            } else if (x.title === '高等教育法规概论') {
              x.imgUrl = '/static/images/gdjyfggl.png'
            } else if (x.title === '高等学校教师职业道德') {
              x.imgUrl = '/static/images/gdxxjszydd.png'
            }
          })
        },
        fail: (err) => {
          console.error('请求失败:', err);
        },
      });
    },
  }
}
</script>

<style lang="scss">
.content {
  background-color: #f0f0f0;
  .topWall {
    height: 400rpx;
    width: 100%;
    background-color: #86d7cd;
  }

  .lunbo {
    width: 100%;
    height: 400rpx;
    position: absolute;
    top: 0;

    .item {
      width: 100%;
      display: flex;
      flex-direction: column;

      .topimg {
        width: 100%;
      }
    }
  }

  .notice {
    display: flex;
    text-align: center;
    width: 96%;
    margin: 0 auto;
    margin-top: 20rpx;

    .icon {
      padding: 10rpx;
      background-color: #86d7cd;
      width: 7%;
      height: 45rpx;
      border-radius: 10rpx 0 0 10rpx;
    }

    .text {
      padding: 10rpx;
      width: 90%;
      background-color: #e9fbfb;
      padding-left: 20rpx;
      font-size: 28rpx;
      border-radius: 0 10rpx 10rpx 0;
    }
  }

  .cen {
    display: flex;
    padding: 20rpx;
    flex-wrap: wrap;
    justify-content: space-between;
    background-color: white;

    .info {
      /* flex: 0 0 25%; */
      flex: 50% 50%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      margin: 12rpx;

      .top {
        width: 150rpx;
        height: 150rpx;
      }

      .bottom {
		text-align: center;
        margin-top: 10rpx;
        align-items: center;
        font-size: 28rpx;
        color: gray;
      }
    }
  }

  .days {
    margin: 20rpx auto;
    width: 96%;
    justify-content: center;
    align-items: center;
    border-radius: 20rpx;
    background-color: white;

    .position {
      padding-top: 20rpx;
      margin: 0 auto;
      width: 96%;
      display: flex;
      justify-content: space-between;
      font-size: 28rpx;

      .left {
        display: flex;
        align-items: center;
      }
      .rigth {
        display: flex;
        align-items: center;
      }
    }

    .time {
      display: flex;
      align-items: center;
      justify-content: center;
      .dayimg {
        width: 150rpx;
        height: 130rpx;
      }
      .daytext {
        font-size: 32rpx;
        font-weight: bold;
        color: #d40000;
      }
    }
  }

  .recommend {
    padding: 30rpx 0 20rpx 0;
    display: flex;
    align-items: center;
    background-color: #ffffff;
    padding-left: 20rpx;
    justify-content: center;

    .re_icon {
      width: 45rpx;
      height: 45rpx;
      margin-right: 10rpx;
    }

    .re_title {
      font-weight: bold;
      font-size: 36rpx;
    }
  }

  .scenicList {
    width: 98%;
    padding: 10rpx 1%;
    display: flex;
    background-color: #f0f0f0;
    flex-wrap: wrap;

    .scenic {
      width: 48%;
      margin: 10rpx 1%;
      display: flex;
      flex-direction: column;

      .scenic-img {
        width: 100%;
        height: 280rpx !important;
        border-radius: 10rpx 10rpx 0 0;
      }

      .scenic-title {
        padding: 10rpx 8rpx;
        font-size: 28rpx;
        background-color: white;
        border-radius: 0 0 10rpx 10rpx;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        font-weight: bold;

        .price {
          margin: 10rpx 0;
          font-size: 30rpx;
          display: flex;
          justify-content: space-between;
          color: #d81e06;
          align-items: center;
          .icon {
            width: 100rpx;
            height: 40rpx;
          }
          .buy {
            display: flex;
            align-items: center;
          }

          .map-icon {
            margin-right: 8rpx;
            width: 28rpx;
            height: 28rpx;
          }
        }
      }
    }
  }
}
</style>
