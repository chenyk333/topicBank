<template>
  <view class="com">
    <view class="optionTOP">
      <view class="comtitle">选择科目</view>
    </view>
    <view class="optionBottom">
      <view :class="'comitem '+[selectedId === (i+1) ? 'check':'']"
            v-for="(item,i) in list.slice(0, 4)"
            @click="change(item.id)">{{item.title}}</view>
    </view>
  </view>
</template>

<script>
//引入vuex的mapGetters，方便调用全局变量
import { mapGetters } from 'vuex'
export default {
  name: "options",
  props: {
    subjectId: {
      type: [Number, String],
      required: true
    },
    list: Array
  }, data () {
    return {
      selectedId: this.subjectId
    };
  }, props: {
    subjectId: Number,
    list: Array
  }, methods: {
    change (id) {
      this.nvid = id
      this.$emit('ChangesubjectId', { subjectId: id });
      this.$emit('closeTC')
    }
  }, watch: {
    subjectId (newVal) {
      this.selectedId = newVal
    }
  }
}
</script>

<style lang="scss">
.com {
  padding: 20rpx;
  .optionTOP {
    display: flex;
    justify-content: center;
    margin-bottom: 20rpx;
    .comtitlemin {
      color: gray;
      font-size: 28rpx;
    }
    .comtitle {
      font-weight: bolder;
    }
  }
  .optionBottom {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    .comitem {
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
    .check {
      background-color: #23beae;
      color: white;
    }
  }
}
</style>