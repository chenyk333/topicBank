<template>
	<view class="content" :style="{height:bghigth+'px'}">
		<view class="title">
			<view class="left">
				<view class="name">广西-高校教师职业道德修养</view>
				<view class="num">(共463道题)</view>
			</view>
			<view class="rigth">
				<image class="icon" src="/static/images/change.png"></image>
			</view>
		</view>
		<!-- <view class="buy">
			购买章节
		</view> -->
		<uni-collapse>
			<uni-collapse-item :open="true" :title="item.title" v-for="(item, index) in topicList" :key="index" thumb="/static/images/daypotic.png">
					<view class="topic" v-for="(chapter, i) in item.chapters" :key="i">
						<view class="top">
							<veiw class="title">
								<view class="name">{{chapter.name}}</view>
								<!-- <view class="state">{{chapter.state}}</view> -->
							</veiw>
							<image class="quick" src="/static/images/quick.png"></image>
						</view>
						<progress percent="30" activeColor="#86d7cd" stroke-width="6" border-radius="20" />
						<view class="bottom">
							<view>答题时长：{{chapter.answeringTime}}</view>
							<view>总题量：{{chapter.total}}</view>
							<view>错误：{{chapter.error}}</view>
							<view>正确：{{chapter.correct}}</view>
						</view>
					</view>
			</uni-collapse-item>
		</uni-collapse>
		
	</view>
</template>

<script>
	export default {
		data() {
			return {
				bghigth:0,
				topicList:[
					{
						title:'2025版题库',
						chapters:[
							{
								name:'第一章 高校教师职业道德的基础',
								state:'未解锁',
								answeringTime:0.2,
								total:'0/54',
								correct:'0/54',
								error:'0/54'
							}
						]
					}
				]
			};
		},onShow() {
			//获取页面高度赋值给this.bghigth
			this.bghigth = this.$store.state.pheight
		},
	}
</script>

<style lang="scss">
.content{
	padding: 20rpx;
	.title{
		display: flex;
		justify-content: space-between;
		align-items: center;
		
		.left{
			display: flex;
			justify-content: center;
			text-align: center;
			height: 50rpx;
			line-height: 50rpx;
			.name{
				font-weight: bold;
				font-size: 30rpx;
			}
			.num{
				display: flex;
				text-align: center;
				font-size: 25rpx;
				color: gray;
			}
		}
		.rigth{
			display: flex;
			font-weight: bold;
			font-size: 30rpx;
			
			.icon{
				width: 40rpx;
				height: 40rpx;
			}
		}
	}
	
	.buy{
		margin-top: 20rpx;
		background-color: #86d7cd;
		text-align: center;
		border-radius: 10rpx;
		color: white;
		height: 80rpx;
		line-height: 80rpx;
	}
	.uni-collapse-item__title-box{
		background-color: #86d7cd;
		.uni-collapse-item__title-text{
			margin: 20rpx 0;
			font-weight: bold;
			font-size: 32rpx;
			color: white;
		}
	}
	
	.topic{
		margin: 20rpx 0;
		.top{
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 10rpx;
			.icon{
				width: 37rpx;
				height: 37rpx;
				margin-right: 10rpx;
			}
			.quick{
				width: 50rpx;
				height: 50rpx;
			}
			.title{
				font-weight: bold;
				.name{
					
				}
				.state{
					margin-left: 20rpx;
					background-color: #95efe3;
					border-radius: 10rpx;
					color: white;
					font-size: 24rpx;
					padding: 8rpx;
					font-weight: 200;
				}
			}
		}
		
		.bottom{
			margin-top: 10rpx;
			display: flex;
			color: gray;
			justify-content: space-between;
			font-size: 26rpx;
		}
	}
}
</style>
