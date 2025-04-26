<template>
	<!-- 订单页面 -->
	<view class="content" :style="{height: winHeight+'px'}">
		<!-- 顶部搜索区域 -->
		<view class="top">
			<input class="code" placeholder="请输入兑换码"/>
			<view class="btn-login">立即兑换</view>
		</view>
		<!-- 订单类型 -->
		<view class="orderType">
			<view class="exhistory">兑换记录</view>
			<veiw class="title">
				<view class="cont">
					<image class="icon" src="/static/images/daypotic.png"></image>
					<view class="name">高校教师职业道德的基础</view>
				</view>
				<view class="time">2025-04-28</view>
			</veiw>
			<!-- 如果用户没有订单则显示以下提示 -->
			<view class="noOrder" v-if="ddList.length === 0">
				<image class="icon" src="../../static/images/noOrder.png"></image>
				<view class="text" >暂无数据</view>
			</view>
		</view>
		
		<view class="word">
			<view class="title">兑换问题说明</view>
			<view class="title">1.刷题系统有时间限制吗?</view>
			<view class="line">题库升级更新需要加钱吗?购买后可以用兑换码激活题库/押题，有效期从购买之日起算;考试题库:购买后，有效期为1年;考前押题:购买后，只对购买当次考试有效，考试结束后失效;温馨提示:在有效期内，免费更新、免费升级，可以清除记录，反复刷题。</view>
			<view class="title">2.题库是否会更新，什么时候更新?</view>
			<view class="line">是的，题库会持续更新的。如果考试大纲或者教材有变化，我们都会第一时间更新;同时新的题目是自动实时更新到题库的。</view>
			<view class="title">3.下单后多久可以发货，发货后还能退款吗?</view>
			<view class="line">一般在12小时内发货或下单成功后系统自动发货，默认发新版系统，题库/资料属于虚拟商品，发货后不能退款哦，请确认后再购买，如果有特殊要求请联系客服。</view>
		</view>
		
	</view>
	
</template>

<script>
	export default {
		data() {
			return {
				//订单列表
				ddList:[],
				//手机屏幕高度
				winHeight:0,
				//用户信息
				userInfo:'',
				active:0,
				orderType:[
					{
						id:0,
						name:'题库订单'
					},{
						id:1,
						name:'押题订单'
					},{
						id:2,
						name:'讲义订单'
					},
				]
			};
		},
		//页面加载的时候调用
		onLoad() {
			//获取手机屏幕的高度赋值给winHeight
			this.winHeight = this.$store.state.pheight
		},
		//页面显示时调用
		onShow() {
			//调用getDinDanList，将用户id传入获取用户订单列表
			this.getDinDanList(this.userInfo.id)	
		},methods:{
			//获取用户订单列表
			getDinDanList(uid){
				let that = this
				
				//准备好获取用户订单列表的api
				let api = this.$store.state.api + 'DinDanList/'
				
				//发送网络请求获取用户订单列表
				uni.request({
					url:api,
					method:'GET',
					data:{
						//传入用户id
						uid:uid
					},success(res) {
						//将获取的数据赋值给ddList
						that.ddList = res.data.ddinfo
						//获取未付款订单的桌号保存到store
						that.ddList.forEach( x => {
							if(!x.is_pay){
								that.$store.state.zhuohao = x.zhInfo
								that.$store.state.ddId = x.id
							}
						})
					}
				})
			},
			//调转到订单详情页面的方法
			toXiangqing(id){
				//调转到订单详情页面
				uni.navigateTo({
					url:`/subpkg/orderinfo/orderinfo?ddId=${id}`,
				})
			},
			orderChange(index){
				//将active值改成当前传入的index(分类的索引下标)
				this.active = index
				let that = this
				let api = this.$store.state.api + 'getCategoryScenic/'
				uni.request({
					url:api,
					method:'GET',
					data:{
						categoryID:index
					},
					success(res) {
						//将返回的数据赋值给scenic
						that.scenic = res.data
					}
				})
			},
		}
	}
</script>

<style lang="scss">
	.content{
		background-color: #f0f0f0;
		padding: 20rpx;
		
		.top{
			background-color: white;
			padding: 20rpx;
			display: flex;
			flex-direction: column;
			justify-content: center;
			text-align: center;
			border-radius: 20rpx;
			margin-bottom: 20rpx;
			
			.code{
				padding: 20rpx;
			}
			.btn-login{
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
		
		.orderType{
			background-color: white;
			padding-bottom: 20rpx;		
			border-radius: 10rpx;
			padding:20rpx;
			.exhistory{
				font-weight: bolder;
			}
			.title{
				display: flex;
				justify-content: space-between;
				.cont{
					display: flex;
					align-items: center;
					.icon{
						width: 35rpx;
						height: 35rpx;
						margin-right: 10rpx;
					}
					.name{
						color: gray;
					}
				}
				
				.time{
					margin-left: 10rpx;
					background-color: #95efe3;
					border-radius: 10rpx;
					color: gray;
					font-size: 24rpx;
					padding: 8rpx;
					font-weight: 200;
				}
			}
			
			.noOrder{
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				position: relative;
				top: 30%;
				
				.icon{
					width: 190rpx;
					height: 160rpx;
				}
				
				.text{
					margin-top: 20rpx;
					font-size: 34rpx;
					color: gray;
				}
			}
		}
		
		.word{
			background-color: white;
			padding: 20rpx;
			border-radius: 10rpx;
			margin-top: 30rpx;
			font-size: 28rpx;
			line-height: 40rpx;
			
			.title{
				margin: 20rpx 0;
				font-weight: bold;
				font-size: 32rpx;
			}
			
			.line{
				margin-top: 10rpx;
				color: gray;
				text-indent: 2em;
			}
		}
	}
</style>
