<template>
	<view>
		<view class="top">
			<uni-section :title="name"type="line" padding>
						<uni-rate size="18" :value="value" />
			</uni-section>
			<veiw class="title">
				<view class="name">{{name}}</view>
			</veiw>
		</view>
	</view>
</template>

<script>
	export default {
		name:"keytitle",
		data() {
			return {
				
			};
		},
		props: {
			name:String,
			value:Number
		}
	}
</script>

<style lang="scss">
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
				font-size: 26rpx;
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
</style>