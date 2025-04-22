<template>
	<view class="content">
		<view class="topWall">
		</view>
		
		<!-- 顶部轮播图区域 -->
		<swiper class="lunbo" autoplay interval=2000>
			<!-- 循环推荐景点数组 -->
			<swiper-item class="item" v-for="(item,i) in lunbo" :key="i"  @click="toInfo(item.id)">
				<!-- 景点图片 -->
				<image class="topimg" mode="aspectFill" :src="item.imgUrl"/>
				<!-- <image class="topimg" mode="aspectFill" :src="item.cover"/> -->
			</swiper-item>
		</swiper>
		
		<view class="notice">
			<image class="icon" src="/static/images/notice.png"></image>
			<view class="text">1.广西高校教资刷题小程序-松鼠题库使用介绍</view>
		</view>
		
		<view class="days">
			<view class="position">
				<view class="left">
					<image src="/static/images/postion.png" style="width: 40rpx;height: 40rpx;"></image>
					<view>教师资格理论考试</view>
				</view>
				
				<view class="rigth">
					<view>广西-高等教育心理学</view>
					<image src="/static/images/change.png" style="width: 35rpx;height: 35rpx;margin-left: 8rpx;"></image>
				</view>
			</view>
			
			<view class="time">
				<image class="dayimg" src="/static/images/time.png"></image>
				<view class="daytext">距离考试还有13天</view>
			</view>
			
		</view>
		
		<view class="cen">
			<view class="info" @click="toPage(0)">
				<image class="top" src="/static/images/practice.png"></image>
				<view class="bottom">章节练习</view>
			</view>
			<view class="info"  @click="toPage(1)">
				<image class="top" src="/static/images/errorTopic.png"></image>
				<view class="bottom">高频错题</view>
			</view>
			<view class="info">
				<image class="top" src="/static/images/lastTopics.png"></image>
				<view class="bottom">历年真题</view>
			</view>
			<view class="info">
				<image class="top" src="/static/images/keynote.png"></image>
				<view class="bottom">考点精析</view>
			</view>			
			<view class="info">
				<image class="top" src="/static/images/menber.png"></image>
				<view class="bottom">狂背四件套</view>
			</view>
			<view class="info">
				<image class="top" src="/static/images/mynote.png"></image>
				<view class="bottom">我的笔记</view>
			</view>
		</view>
		
		<view class="recommend">
			<image src="/static/images/recommend.png" class="re_icon"></image>
			<view class="re_title">推荐题库</view>
		</view>
		
		<!-- 课程列表 -->
		<view class="scenicList">
			<view class="scenic"  v-for="(item,i) in course" @click="toInfo(item.id)">
				<!-- 课程图片 -->
				<image class="scenic-img" :src="item.imgUrl" mode="aspectFill"></image>
				<!-- 课程标题 -->
				<view class="scenic-title">
					<view>{{ item.name }}</view>
					<view class="price">
						<!-- 课程价格 -->
						<view>￥{{ item.price }}</view>
						<view class="buy">
							立即购买
						</view>
					</view>
				</view>
			</view>
		</view>
		
	</view>
</template>

<script>
	export default {
		data() {
			return {
				lunbo: [
					{
						id:'1',
						imgUrl:'/static/images/lunbo1.jpg'
					},
					{
						id:'2',
						imgUrl:'/static/images/lunbo2.jpg'
					}
				],
				course:[
					{
						id:'1',
						name:"广西-高等心理教育",
						price:"25.00",
						imgUrl:"/static/images/course.jpg"
					},
					{
						id:'1',
						name:"广西-高等心理教育",
						price:"25.00",
						imgUrl:"/static/images/course.jpg"
					}
				]
			}
		},
		onLoad() {
			//获取当前手机屏幕的宽度赋值给this.imgwidth
			this.$store.state.pwidth = uni.getSystemInfoSync().screenWidth
			
			//获取当前手机屏幕的高度赋值给this.winHeight
			this.$store.state.pheight = uni.getSystemInfoSync().windowHeight
		},
		methods: {
			toPage(num){
				
				//判断是否登陆，如果未登录则跳转至登陆页
				/* if(this.is_denglu === 0) return uni.navigateTo({
					url:'/subpkg/login/login'
				}) */
				
				//判断传进来的索引值
				switch(num){
					case 0: 
						//索引为1则跳转到章节练习
						uni.navigateTo({
							url:'/subpkg/practice/practice',
						})
					break;
					case 1:
						//索引为1则跳转到高频错题
						uni.navigateTo({
							url:'/subpkg/wrongquestion/wrongquestion',
						})
					break;
					case 2:
						//索引为2则跳转到我的收藏
						uni.navigateTo({
							url:'/subpkg/broswerhistory/broswerhistory'
						})
					break;
					case 3:
						//索引为3则跳转到我的错题
						uni.navigateTo({
							url:'/subpkg/enrollrecord/enrollrecord'
						})
					break;	
					case 4:
						//索引为4则跳转到我的订单
						uni.navigateTo({
							url:'/subpkg/order/order'
						})
					break;
					case 5:
						//索引为5则跳转到编辑资料
						uni.navigateTo({
							url:'/subpkg/userInfo/userInfo'
						})
					break;
					case 6:
						//索引为6则跳转到用户协议
						uni.navigateTo({
							url:'/subpkg/protocol/protocol'
						})
					break;
					case 7:
						//索引为6则跳转到联系我们
						uni.navigateTo({
							url:'/subpkg/contactus/contactus'
						})
					break;
				}
			}
		}
	}
</script>

<style lang="scss">
	.content{
		background-color: #f0f0f0;
		.topWall {
			height: 400rpx;
			width: 100%;
			background-color: #86d7cd;
		}
		
		.lunbo{
			width: 100%;
			height: 400rpx;
			position: absolute;
			top: 0;
		
			.item{
				width: 100%;
				display: flex;
				flex-direction: column;
				
				.topimg{
					width: 100%;
				}
			}
		}
		
		.notice{
			display: flex;
			text-align: center;
			width: 96%;
			margin: 0 auto;
			margin-top: 20rpx;
					
			.icon{
				padding: 10rpx;
				background-color: #86d7cd;
				width: 7%;
				height: 45rpx;
				border-radius: 10rpx 0 0 10rpx;
			}
			
			.text{
				padding: 10rpx;
				width: 90%;
				background-color: #e9fbfb;
				padding-left: 20rpx;
				font-size: 28rpx;
				border-radius: 0 10rpx 10rpx 0;
			}
		}
		
		.cen{
			display: flex;
			padding: 0 20rpx;
			flex-wrap: wrap;
			justify-content: space-between;
			background-color: white;
			
			.info{
				flex: 0 0 25%;
				display: flex;
				flex-direction: column;
				justify-content: center;
				align-items: center;
				margin: 12rpx;
				
				.top{
					width: 130rpx;
					height: 130rpx;
				}
				
				.bottom{
					margin-top: 10rpx;
					align-items: center;
					font-size: 28rpx;
					color: gray;
				}
			}
			
		}
		
		.days{
			margin: 20rpx auto;
			width: 96%;
			justify-content: center;
			align-items: center;
			border-radius: 20rpx;
			background-color: white;
			
			.position{
				padding-top: 20rpx;
				margin: 0 auto;
				width: 96%;
				display: flex;
				justify-content: space-between;
				font-size: 28rpx;
				
				.left{
					display: flex;
					align-items: center;
					
				}
				.rigth{
					display: flex;
					align-items: center;
				}
			}
			
			.time{
				display: flex;
				align-items: center;
				justify-content: center;
				.dayimg{
					width: 150rpx;
					height: 130rpx;
				}
				.daytext{
					font-size: 32rpx;
					font-weight: bold;
					color: #d40000;
				}
			}
			
		}
		
		.recommend{
			padding: 30rpx 0 20rpx 0;
			display: flex;
			align-items: center;
			background-color: #ffffff;
			padding-left: 20rpx;
			justify-content: center;
			
			.re_icon{
				width: 45rpx;
				height: 45rpx;
				margin-right: 10rpx;
			}
			
			.re_title{
				font-weight: bold;
				font-size: 36rpx;
			}
		}
		
		.scenicList{
			width: 98%;
			padding: 10rpx 1%;
			display: flex;
			background-color: #f0f0f0;
			flex-wrap: wrap;
			
			.scenic{
				width: 48%;
				margin: 10rpx 1%;
				display: flex;
				flex-direction: column;
				
				.scenic-img{
					width: 100%;
					height: 280rpx !important;
					border-radius: 10rpx 10rpx 0 0;
				}
				
				.scenic-title{
					padding: 10rpx 8rpx;
					font-size: 28rpx;
					background-color: white;
					border-radius: 0 0 10rpx 10rpx;
					display: flex;
					flex-direction: column;
					justify-content: space-between;
					font-weight: bold;
					
					.price{
						margin: 10rpx 0;
						font-size: 30rpx;
						display: flex;
						justify-content: space-between;
						color: #d81e06;
						align-items: center;
						
						.buy{
							display: flex;
							align-items: center;
						}
						
						.map-icon{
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
