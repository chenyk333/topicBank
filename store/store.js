import Vue from 'vue'

//引入vuex用来存储全局变量和方法
import Vuex from 'vuex'

//注册vuex
Vue.use(Vuex)

//导出vuex.store方便外界调用
export default new Vuex.Store({
	
	//全局变量列表
	state:{
		//请求接口地址
		api:'http://127.0.0.1:8000/',
		//当前手机屏幕宽度
		pwidth:0,
		//当前手机屏幕高度
		pheight:0,
		//记录用户信息
		userInfo:''
	},
	//全局方法
	mutations:{
		//更新用户信息的方法
		updateUserInfo(state,userInfo){
			//将全局变量userInfo赋值为新传入的用户信息
			state.userInfo = userInfo
		},
	},
	//获取变量
	getters:{
		
	}
	
})