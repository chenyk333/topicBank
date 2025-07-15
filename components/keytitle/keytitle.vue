<template>
  <view class="keytitle-container">
    <!-- 星星放在左边，尺寸更小 -->
    <view class="rating-section">
      <uni-rate size="14"
                :value="value"
                readonly />
    </view>
    <!-- 文字放在右边，占据更多空间 -->
    <view class="title-section">
      <text class="name"
            :title="name">{{displayName}}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: "keytitle",
  data () {
    return {
      maxLength: 17 // 增加最大显示字符数
    };
  },
  props: {
    name: String,
    value: Number
  },
  computed: {
    displayName () {
      if (!this.name) return '';

      if (this.name.length <= this.maxLength) {
        return this.name;
      }

      return this.name.substring(0, this.maxLength) + '...';
    }
  }
}
</script>

<style lang="scss">
.keytitle-container {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 0;

  .rating-section {
    flex-shrink: 0; // 防止星星被压缩
    margin-right: 12rpx; // 星星和文字之间的间距

    // 进一步减小星星组件的尺寸
    ::v-deep .uni-rate {
      .uni-rate__icon {
        margin-right: 2rpx !important; // 减少星星之间的间距
        font-size: 20rpx !important; // 减小星星字体大小
      }
    }
  }

  .title-section {
    flex: 1; // 占据剩余所有空间
    min-width: 0; // 确保可以收缩

    .name {
      font-size: 28rpx;
      font-weight: bold;
      color: white;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      display: block;
      width: 100%;
      line-height: 1.2;
    }
  }
}
</style>