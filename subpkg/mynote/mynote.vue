<template>
	<view class="content" :style="{height:bghigth+'px'}">
		<!-- 导航菜单 -->
		<view class="maxtop">
			<view class="orderType">
				<view class="item" :class="[item.id===active?'select':'']" v-for="(item,i) in question" :key="i" @click="orderChange(item.id)" >{{ item.name }}</view>
			</view>
			
			<view class="topic" v-for="(item,i) in noteList">
				<view class="top">
					<veiw class="title">
						<image class="icon" src="/static/images/daypotic.png"></image>
						<view class="name">{{item.name}}</view>
					</veiw>
					<view class="bottom">
						来源与：{{item.origin}}
					</view>
				</view>
				<image class="quick" src="/static/images/quick.png"></image>
			</view>
			<!-- 如果用户没有订单则显示以下提示 -->
			<view class="noOrder" v-if="noteList.length === 0">
				<image class="icon" src="../../static/images/noOrder.png"></image>
				<view class="text" >暂无数据</view>
			</view>
			
		</view>
		
	</view>
</template>

<script>
	export default {
		data() {
			return {
				bghigth:0,
				active:0,
				question:[
					{
						id:0,
						name:'全部'
					},{
						id:1,
						name:'单选题'
					},{
						id:2,
						name:'多选题'
					},{
						id:3,
						name:'判断题'
					},{
						id:4,
						name:'填空题'
					},
				],
				noteList:[
					{	
						id:"0",
						name:"社会道德包括（）",
						origin:"章节练习"
					}
				]
			};
		},
		onShow() {
			//获取页面高度赋值给this.bghigth
			this.bghigth = this.$store.state.pheight
		},
		methods:{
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
	.maxtop{
		.orderType{
			margin-top: 20rpx;
			background-color: white;
			display: flex;
			justify-content: space-around;
			padding-bottom: 20rpx;
		
			.item{
				width: 15%;
				height: 50rpx;
				text-align: center;
				color: gray;
			}
			.select{
				border-bottom: #86d7cd 5rpx solid;
				color: #86d7cd;
			}
		}
		.topic{
			margin: 20rpx;
			padding: 20rpx;
			background-color: white;
			border-radius: 10rpx;
			display: flex;
			justify-content: space-between;
			.top{
				margin-bottom: 10rpx;
				.icon{
					width: 35rpx;
					height: 35rpx;
					margin-right: 10rpx;
				}
				.title{
					display: flex;
					align-items: center;
				}
			}
			
			.quick{
				width: 100rpx;
				height: 100rpx;
			}
			
			.bottom{
				margin-top: 10rpx;
				display: flex;
				color: gray;
				justify-content: space-between;
				font-size: 26rpx;
			}
		}
		
		.noOrder{
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			margin-top: 50rpx;
			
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
}
</style>
