<template>
	<!-- 订单页面 -->
	<view class="content" :style="{height: winHeight+'px'}">
		<!-- 顶部搜索区域 -->
		<view class="top">
			<view class="search_btn">
				<!-- 搜索图标和输入框 -->
				<image class="icon" src="/static/images/搜索.png" />
				<input class="inputText" placeholder="请输入搜索关键字" v-model="keyWord"/>
				
				<!-- 搜索按钮 -->
				<text class="searchbt" @click="search()">搜索</text>
			</view>
		</view>
		<!-- 订单类型 -->
		<view class="orderType">
			<view class="item" :class="[item.id===active?'select':'']" v-for="(item,i) in orderType" :key="i" @click="orderChange(item.id)" >{{ item.name }}</view>
		</view>
		<!-- 订单 -->
		<view class="orderInfo" v-for="(item,i) in ddList" :key="i">
			
		</view>
		
		<!-- 如果用户没有订单则显示以下提示 -->
		<view class="noOrder" v-if="ddList.length === 0">
			<image class="icon" src="../../static/images/noOrder.png"></image>
			<view class="text" >暂无数据</view>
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
		
		.top{
			background-color: white;
			padding-bottom: 20rpx;
			.search_btn{
				height: 60rpx;
				display: flex;
				border-radius: 50rpx;
				margin: 20rpx;
				align-items: center;
				background-color: #f8f8f8;
				.inputText{
					width: 100%;
					font-size: 28rpx;
				}
				
				.icon{
					margin: 0 15rpx;
					width: 45rpx;
					height: 35rpx;
				}
				.searchbt{
					width: 160rpx;
					height: 60rpx;
					background-color: #86d7cd;
					border-radius:50rpx;
					color: white;
					text-align: center;
					line-height: 60rpx;
					font-size: 28rpx;
				}
			}
		}
		
		.orderType{
			background-color: white;
			display: flex;
			justify-content: space-around;
			padding-bottom: 20rpx;
		
			.item{
				width: 150rpx;
				height: 50rpx;
				text-align: center;
				color: gray;
			}
			.select{
				border-bottom: #86d7cd 5rpx solid;
				color: #86d7cd;
			}
		}
		
		.orderInfo{
			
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
				height: 180rpx;
			}
			
			.text{
				margin-top: 20rpx;
				font-size: 34rpx;
				color: gray;
			}
		}
		
	}
</style>
