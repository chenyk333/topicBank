<template>
	<!-- 登陆页面 -->
	<view class="content" :style="{height: height+'px'}">
		<!--登陆页面的图标-->
		<image class="login-icon" src="/static/images/squirrel.jpg"></image>
		
		<view class="title">松鼠题库</view>
		
		<view class="description">专注广西高校教资刷题</view>
		
		<!--登陆按钮-->
		<view class="btn-login"  @click="wxlogin()">授权登陆</view>
		
		<!--登陆提示-->
		<view class="tips-text">
			<image class="check" src="/static/images/select.png" v-if="is_check" @click="changeCheck()"></image>
			<image class="check" src="/static/images/noSelect.png" @click="changeCheck()" v-else></image>
			我已经阅读并同意
			<view class="protocol" @click="toProtocol()">《用户服务协议》</view>
		</view>
		
	</view>
</template>

<script>
	export default {
		data() {
			return {
				//页面高度
				height:0,
				//关闭弹出的关键字
				type:'close',
				//判断是否登陆，0为未登录
				is_check:false
			};
		},
		onLoad() {
			//在页面加载的时候调用uni.getSystemInfoSync获取手机屏幕高度并赋值给height
			this.height = this.$store.state.pheight
		},methods:{
			//微信登录
			wxlogin(){
				let that = this
				
				if(!this.is_check){
					//提示请先同意用户协议
					return uni.showToast({
						title:'请先同意用户服务协议',
						icon:'none'
					})
				}
				
				//提示登录中
				uni.showLoading({
					title:'登录中...'
				})
				
				//调用用户授权信息接口
				uni.getUserProfile({
					desc:'授权信息',
					success:(res)=>{
						uni.login({
						  provider: 'weixin', //使用微信登录
						  success: function (loginRes) {
							// 准备参数对象
							const query = {
							  code: loginRes.code,
							  encryptedData: res.encryptedData,
							  iv: res.iv,
							  rawData: res.rawData,
							  signature: res.signature
							}
							//准备后端的登陆api
							let api = that.$store.state.api + 'wxlogin/'
							//向发送登陆请求
							uni.request({
								url: api,
								data: query,
								method:"POST",
								success: (loginResult) => {
									
									//如果后端返回的code不为200
									if(loginResult['data'].code !== 200 ) 
									//则弹出提示框登录失败
									return uni.showToast({
										title:'登陆失败',
										icon:'error'
									})
									
									//否则用commit调用store的updateUserInfo更新登陆后的用户信息
									that.$store.commit("updateUserInfo",loginResult.data.data)
									
									//弹出提示框登录成功
									uni.showToast({
										title:loginResult['data'].msg,
										icon:'success'
									})
									
									//1秒后返回原来页面
									setTimeout( ()=>{
										uni.navigateBack()
									},1000)
								},
								fail() {
									//提示登陆失败
									uni.showToast({
										title:'登陆失败',
										icon:'error'
									})
								}
							 })
							 //隐藏加载进度条
							 uni.hideLoading()
						   }
						});	
					}
				}) 
			},
			changeCheck(){
				this.is_check = !this.is_check
				console.log(this.is_check)
			},
			toProtocol(){
				uni.navigateTo({
					url:'/subpkg/protocol/protocol',
				})
			}
			
		},
		
	}
</script>

<style lang="scss">
	.content{
		display: flex;
		align-items: center;
		flex-direction: column;
		justify-content: center;
		background-image: linear-gradient(to bottom, #88d2ff, #ffffff);
		
		.login-icon{
			width: 450rpx;
			height: 450rpx;
			border-radius: 20rpx;
			background-color: white;
			margin-bottom: 20rpx;
		}
		
		.title{
			font-size: 46rpx;
			font-weight: bold;
			margin-top: 50rpx;
		}
		
		.description{
			color: gray;
		}
		
		.btn-login{
			margin: 20rpx;
			width: 80%;
			height: 80rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 50rpx;
			background-color: #86d7cd;
			color: white;
			margin-top: 50rpx;
			font-size: 36rpx;
		}
		
		.tips-text{
			display: flex;
			font-size: 16px;
			color: gray;
			
			.check{
				margin-right: 10rpx;
				width: 45rpx;
				height: 45rpx;
			}
			
			.protocol{
				color: #86d7cd;
			}
		}
		
	}
</style>
