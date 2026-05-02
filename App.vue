<script>
export default {
  onLaunch: function () {
    console.log('App Launch')
  },
  onShow: function () {
    console.log('App Show')
    // 应用显示时启动定时器（如果用户已登录）
    //this.startTimerIfLoggedIn()
  },
  onHide: function () {
    console.log('App Hide')
    // 应用隐藏时停止定时器
    //this.$store.dispatch('stopUpdateTimer')
  },
  onUnload: function () {
    console.log('App Unload')
    // 应用卸载时停止定时器
    //this.$store.dispatch('stopUpdateTimer')
  },
  methods: {
    /* startTimerIfLoggedIn () {
      // 检查用户是否已登录
      if (this.$store.state.userInfo && this.$store.state.userInfo !== '') {
        this.$store.dispatch('startUpdateTimer')
      }
    } */
  }
}
</script>

<style>
/*每个页面公共css */
</style>
