<template>
	<view class="content" :style="{height: height+'px'}">
		<view class="type">
			<view class="information">
				<view class="contactus">
					<image class="icon" src="/static/images/wachat.png"></image>
					<view class="info">
						<view class="title">微信客服</view>
						<view class="text">{{lxfs.wx}}</view>
					</view>
				</view>
				<view class="copyContent" @click="copyToClipboard(lxfs.wx)">复制内容</view>
			</view>
			
			<view class="information">
				<view class="contactus">
					<image class="icon" src="/static/images/qq.png"></image>
					<view class="info">
						<view class="title">QQ客服</view>
						<view class="text">{{lxfs.qq}}</view>
					</view>
				</view>
				<view class="copyContent" @click="copyToClipboard(lxfs.qq)">复制内容</view>
			</view>
			
			<view class="information">
				<view class="contactus">
				    <image class="icon" src="/static/images/phone.png"></image>
					<view class="info">
						<view class="title">紧急联系</view>
						<view class="text">{{lxfs.wx}}</view>
					</view>
				</view>
				<view class="copyContent" @click="copyToClipboard(lxfs.wx)">复制内容</view>
			</view>
		</view>
		
		<view class="backPage" @click="toBack()">返回</view>		
	</view>
</template>

<script>
	export default {
		data() {
			return {
				height:0,
				lxfs:{
					wx:'17758656562',
					qq:'2864528155'
				}
			};
		},
		onLoad() {
			//在页面加载的时候调用uni.getSystemInfoSync获取手机屏幕高度并赋值给height
			this.height = uni.getSystemInfoSync().windowHeight
		},
		methods:{
			toBack(){
				uni.navigateBack()
			},
			copyToClipboard(info) {
			  uni.setClipboardData({
				data: info, // 要复制的内容
				success: function () {
				  uni.showToast({
					title: '复制成功',
					icon: 'success',
					duration: 2000
				  });
				},
				fail: function () {
				  uni.showToast({
					title: '复制失败',
					icon: 'none',
					duration: 2000
				  });
				}
			  });
			}
		}
	}
</script>

<style lang="scss">
.content{
	background-color: #f0f0f0;
	padding: 20rpx;
	
	.type{
		display: flex;
		flex-direction: column;
		background-color: white;
		border-radius: 10rpx;
		
		.information{
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 20rpx;
			height: 100rpx;
			
			.contactus{
				display: flex;
				justify-content: center;
				
				.icon{
					width: 100rpx;
					height: 100rpx;
				}
				
				.info{
					display: flex;
					flex-direction: column;
					justify-content: center;
					margin-left: 15rpx;
					
					.title{
						font-size: 32rpx;
						font-weight: bold;
					}
					.text{
						font-size: 28rpx;
						color: gray;
					}
				}
			}
			
			.copyContent{
				height: 20rpx;
				display: flex;
				align-items: center;
				padding: 20rpx;
				border-radius: 20rpx;
				background-color: #ecfefe;
				color: #bedcda;
			}
		}
	}
	.backPage{
		text-align: center;
		border-radius: 50rpx;
		background-color: #86d7cd;
		color: white;
		margin-top: 50rpx;
		font-size: 36rpx;
		padding: 12rpx 0;
	}
}
</style>
