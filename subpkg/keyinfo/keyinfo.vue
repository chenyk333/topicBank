<template>
	<view class="content" :style="{height:bghigth+'px'}">
		<view class="title">
			<view class="left">
				<view class="name">教育学考点精析</view>
			</view>
			<view class="rigth">
				第一章
			</view>
		</view>

		<uni-collapse v-for="(chapter, i) in topicList.chapters" :key="i">
			<uni-collapse-item titleBorder="none" :border="false">
				<template v-slot:title>
					<keytitle :name="chapter.name" :value="2.5"></keytitle>
				</template>
				<view class="bottom">
					<rich-text :nodes="chapter.text"></rich-text>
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
				topicList:{
						title:'第一章 高等教育概述',
						chapters:[
							{
								name:"高等教育学研究的基本内容",
								text:"1.研究高等教育的基本理论；<br>2.研究如何培养德才兼备的高级专门人才；<br>3.研究高等学校如何发展科学；<br>4.研究高等学校如何有效开展社会服务；<br>5.研究高等学校三大职能如何有机统一。",
							}
						]
					}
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
			text-align: center;
			.name{
				font-weight: bold;
				font-size: 30rpx;
			}
		}
		
	}
	.uni-collapse-item__title-wrap{
		margin: 20rpx 0;
		height: 70rpx;
		background-color: #86d7cd;
		line-height: 70rpx;
		color: white;
		border-radius: 10rpx;
		padding: 0 20rpx;
	}
	
	.topic{
		margin: 8rpx 0;
		.top{
			display: flex;
			align-items: center;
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
