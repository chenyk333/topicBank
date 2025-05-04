<template>
	<view class="content" :style="{height:bghigth+'px'}">
		<view class="title">
			<view class="left">
				<view class="name">{{keynote[keynoteID].name}}</view>
			</view>
			<view class="rigth"  @click="toggle('bottom')">
				<image src="/static/images/change.png" style="width: 35rpx;height: 35rpx;margin-left: 8rpx;"></image>
			</view>
		</view>
		
		<view class="topic" v-for="(item, i) in topicList" :key="i">
			<view class="top" @click="tokeyInfo()">
				<veiw class="title">
					<view class="name">{{item.title}}</view>
					<image class="icon" src="/static/images/check.png"></image>
				</veiw>
			</view>
		</view>
		<uni-popup ref="popup" borderRadius="20rpx 20rpx 0 0" background-color="#fff">
			<options keynoteID=keynoteID :list="keynote"  @ChangeNavigationID="handle" v-on:closeTC='closeTC()'></options>
		</uni-popup>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				keynoteID:0,
				keynote:this.$store.state.keynote,
				bghigth:0,
				topicList:[
					{
						title:'第一章 高等教育概述',
						chapters:[
							{
								name:'高等教育学研究的基本内容',
								state:'未解锁',
								answeringTime:0.2,
								total:'0/54',
								correct:'0/54',
								error:'0/54'
							},
						]
					},{
						title:'第一章 高等教育概述',
						chapters:[
							{
								name:'高等教育学研究的基本内容',
								state:'未解锁',
								answeringTime:0.2,
								total:'0/54',
								correct:'0/54',
								error:'0/54'
							},
						]
					}
				]
			};
		},onShow() {
			//获取页面高度赋值给this.bghigth
			this.bghigth = this.$store.state.pheight
		},methods: {
			tokeyInfo(){
				uni.navigateTo({
					url:'/subpkg/keyinfo/keyinfo'
				})
			},
			toggle(type) {
				this.type = type
				// open 方法传入参数 等同在 uni-popup 组件上绑定 type属性
				this.$refs.popup.open(type)
				
			},
			handle(data){
				this.navigationID = data.navigationID
			},
			closeTC(){
				this.$refs.popup.close()
			},
		}
	}
</script>

<style lang="scss">
.content{
	padding: 20rpx;
	.title{
		margin-bottom: 10rpx;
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
				width: 30rpx;
				height: 30rpx;
			}
		}
	}
	
	.topic{
		margin-bottom: 20rpx;
		.top{
			background-color: #86d7cd;
			padding: 20rpx;
			border-radius: 10rpx;
			justify-content: space-between;
			margin-bottom: 10rpx;
			color: white;
			.icon{
				width: 37rpx;
				height: 37rpx;
				margin-right: 10rpx;
			}
		}
	}
}
</style>
