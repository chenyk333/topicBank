<template>
	<view class="com">
		<view class="optionTOP">
			<view class="comtitle">选择科目</view>
		</view>
		<view class="optionBottom">
			<view :class="'comitem '+[nvid === i ? 'check':'']" v-for="(item,i) in list" @click="change(item.id)">{{item.name}}</view>
		</view>
	</view>
</template>

<script>
	//引入vuex的mapGetters，方便调用全局变量
	import { mapGetters } from 'vuex'
	export default {
		name:"options",
		data() {
			return {
				nvid:this.navigationID
			};
		},props:{
			navigationID:Number,
			list:Array
		},methods:{
			change(id){
				this.nvid = id
				this.$emit('ChangeNavigationID', { navigationID: id });
				this.$emit('closeTC')
			}
		}
	}
</script>

<style lang="scss">
.com{
	padding: 20rpx;
	.optionTOP{
		display: flex;
		justify-content: center;
		margin-bottom: 20rpx;
		.comtitlemin{
			color: gray;
			font-size: 28rpx;
		}
		.comtitle{
			font-weight: bolder;
		}
	}
	.optionBottom{
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		.comitem{
			height: 80rpx;
			padding: 5rpx;
			margin: 10rpx 0;
			background-color: #f0f0f0;
			flex: 0 0 48%;
			border-radius: 10rpx;
			font-size: 22rpx;
			display: flex;
			align-items: center;
			justify-content: center;
		}
		.check{
			background-color: #23beae;
			color: white;
		}
	}
}
</style>