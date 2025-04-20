<template>
	<!-- 个人信息页面 -->
	<view class="content" :style="{height: bghigth+'px'}">
		
		<!-- 显示头像图片 -->
		<view class="head" @click="changeTx()">
			<image src="/static/images/squirrel.jpg" class="headimg"></image>
		</view>
		
		<!-- 显示昵称 -->
		<view class="item">
			<text class="text">昵称</text>
			<input class="inputText" placeholder="请输入昵称" v-model="userinfo.name"/>
		</view>
		
		<!-- 显示手机号 -->
		<view class="item">
			<text class="text">手机号</text>
			<input class="inputText" v-model="userinfo.account" placeholder="请输入手机号" maxlength="11" type="text"></input>
		</view>
		
		<!-- 显示性别 -->
		<view class="item">
			<text class="text">性别</text>
			<picker mode="selector" :range="sex" :value="index" @change="changeSex" >
				<view class="inputText">
					{{ userinfo.sex == false ?'男':'女' || ''}}
				</view>
			</picker>
		</view>
		
		<!-- 提交按钮 -->
		<view class="submit" @click="submit()">更新资料</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				//用户信息
				userinfo:{},
				//页面高度
				bghigth:0,
				//性别
				sex:['男','女'],
				// 旧头像
				oldAvatar:'',
			};
		},
		//页面加载时调用
		onLoad() {
			//获取手机屏幕高度赋值给this.bghigth
			this.bghigth = this.$store.state.pheight
			
			//获取用户信息赋值给this.userinfo
			this.userinfo = this.$store.state.userInfo
			
			//将用户头像赋值给旧头像
			this.oldAvatar = this.userinfo.avatar
		},
		methods:{
			//改变性别
			changeSex(){
				//将所选性别赋值给当前用户
				this.userinfo.sex = !this.userinfo.sex
			},
			//改变头像
			changeTx(){
				let that = this
				//打开相册
				uni.chooseImage({
					//设置选取图片数为1
					count: 1, 
					sizeType: ['original', 'compressed'], //可以指定是原图还是压缩图，默认二者都有
					sourceType: ['album','camera'], //album 允许从相册选图，camera 运行使用相机拍照
					success: function (res) {
						//将上传的头像赋值给userinfo.avatar
						that.userinfo.avatar = res.tempFilePaths[0]
					}
				});
			},
			//点击提交按钮时调用
			submit(){
				
				let that = this
				
				//获取当前用户的手机号
				let phone = that.userinfo.account
				
				//准备正则表达式规则
				const reg = /^[1][3,4,5,6,7,8,9][0-9]{9}$/;
				
				//如果用户手机号不通过正则表达式规则
				if (!reg.test(phone) && phone != null ){
					//则显示消息请输入正确的手机号码
					return uni.showToast({
						title:'请输入正确的手机号码',
						icon:"error"
					})
				}
				
				//如果用户手机号的输入合法通过规则则准备好修改个人信息的api
				let api = this.$store.state.api + 'changeUser/'
				
				//调用this.uploadInfo传入api和用户头像还有用户信息
				this.uploadInfo(api, that.userinfo.avatar, that.userinfo)
			},uploadInfo(api, filePath, userInfo){
				
				let that = this
				//如果用户头像还是原来的头像
				if(filePath === this.oldAvatar){
					//则发送网络请求
					return uni.request({
						url:api,
						method:"POST",
						data:{
							userInfo:userInfo//发送用户信息
						},success(res) {
							console.log(res)
							//获取请求结果，将新获取的用户信息和服务器返回的消息传入this.getSuccess方法
							that.getSuccess(res.data.data, res.data.msg)
						}
					})
				}
				//如果用户上传过头像
				else{
					//发起网络请求
					uni.uploadFile({
						url: api,
						filePath: filePath,	//发送新的头像
						name: 'file',	//后端接收的文件名位file
						formData:{
							'userInfo':JSON.stringify(userInfo)	//发送用户信息
						},success(res) {
							let jsonRes = JSON.parse(res.data)
							//获取请求结果，将新获取的用户信息和服务器返回的消息传入this.getSuccess方法
							that.getSuccess(jsonRes.data,jsonRes.msg)
						}
					})
				}
				
			},
			//接收更改后的用户信息和msg
			getSuccess(data, msg){
				//将新的用户信息赋值给this.userinfo
				this.userinfo = data
				//通过commit调用updateUserInfo在store里备份一遍修改后的用户信息
				this.$store.commit('updateUserInfo',data)
				
				//弹出后端返回的消息
				uni.showToast({
					title:msg,
					icon:'success'
				})
				
				//1.2秒后跳转到我的页面
				setTimeout( () => {
					uni.switchTab({
						url:'/pages/my/my'
					})
				},1200)
			}
		}
	}
</script>

<style lang="scss">
	.content{
		box-sizing: border-box;
		padding: 20rpx;
		display: flex;
		flex-direction: column;
		line-height: 70rpx;
		background-image: linear-gradient(to bottom, #88d2ff, #ffffff);
		
		.head{
			margin: 50rpx 0 20rpx 0;
			display: flex;
			align-items: center;
			justify-content: center;
			
			.headimg{
				width: 300rpx;
				height: 300rpx;
				border-radius: 200rpx;
				background-color: #86d7cd;
			}
		}
		
		.item{
			margin-top: 20rpx;
			display: flex;
			border-bottom: 5rpx dotted #f0f0f0;
			padding-bottom: 20rpx;
			align-items: center;
			
			.text{
				font-weight: bold;
				width: 100rpx;
			}
			
			.inputText{
				margin-left: 50rpx;
				text-align: left;
				color: gray;
			}
			
			picker{
				
				.check-el{
					display: flex;
					flex-direction: column;
					line-height: 35rpx;
					
					.tishi{
						font-size: 26rpx;
						color: #808080;
					}
				}
			}
		
		}
		
		.submit{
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
