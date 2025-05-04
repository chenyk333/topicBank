<template>
	<view class="content" :style="{height:bghigth+'px'}">
		<view class="title">
			<view class="left">
				<view class="name">{{member[memberID].name}}</view>
			</view>
			<view class="rigth"  @click="toggle('bottom')">
				<image src="/static/images/change.png" style="width: 35rpx;height: 35rpx;margin-left: 8rpx;"></image>
			</view>
		</view>
		
		
		<uni-collapse>
			<uni-collapse-item :open="true" :title="item.title" v-for="(item, index) in topicList" :key="index" thumb="/static/images/daypotic.png" title-border="none">
					<view class="topic" v-for="(chapter, i) in item.chapters" :key="i" @click="toAnswer(chapter.id)">
						<view class="top">
							<veiw class="title">
								<view class="name">{{chapter.name}}</view>
								<!-- <view class="state">{{chapter.state}}</view> -->
							</veiw>
							<image class="quick" src="/static/images/quick.png"></image>
						</view>
						<progress percent="30" activeColor="#86d7cd" stroke-width="6" border-radius="20" />
						<view class="bottom">
							<view>总题量：{{chapter.total}}</view>
							<view>错误：{{chapter.error}}</view>
							<view>正确：{{chapter.correct}}</view>
						</view>
					</view>
			</uni-collapse-item>
		</uni-collapse>
		<uni-popup ref="popup" borderRadius="20rpx 20rpx 0 0" background-color="#fff">
			<options memberID=memberID :list="member"  @ChangeNavigationID="handle" v-on:closeTC='closeTC()'></options>
		</uni-popup>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				memberID:0,
				member:this.$store.state.member,
				bghigth:0,
				topicList:[
					{
						title:'《高等教育学》狂背试卷（一）',
						chapters:[
							{
								name:'单选题',
								state:'未解锁',
								total:'0/54',
								correct:'0/54',
								error:'0/54'
							},
							{
								name:'多选题',
								state:'未解锁',
								total:'0/54',
								correct:'0/54',
								error:'0/54'
							},
							{
								name:'填空',
								state:'未解锁',
								total:'0/54',
								correct:'0/54',
								error:'0/54'
							},
							{
								name:'判断',
								state:'未解锁',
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
		},methods:{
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
			toAnswer(id){
				uni.navigateTo({
					url:'/subpkg/answer/answer',
				})
			}
		}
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
				width: 30rpx;
				height: 30rpx;
			}
		}
	}
	
	.uni-collapse-item__title-box{
		height: 80rpx;
		background-color: #86d7cd;
		border-radius: 10rpx;
		color: white;
	}
	
	.topic{
		margin: 8rpx 0;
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
