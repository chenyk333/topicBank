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
		userInfo:'',
		navigation:[
			{
				id:0,
				name:"广西-高等教育心理学"
			},{
				id:1,
				name:"广西-高等教育学"
			},{
				id:2,
				name:"广西-高等教育法规"
			},{
				id:3,
				name:"广西-高等高校教师职业道德修养"
			},
		],keynote:[
			{
				id:0,
				name:"教育学考点精析"
			}
		],member:[
			{
				id:0,
				name:"2023年广西高校教师资格证考试"
			}
		]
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
		navigation(state){
			return state.navigation
		},
		keynote(state){
			return state.keynote
		},
		member(state){
			return state.member
		},
	}
	
})