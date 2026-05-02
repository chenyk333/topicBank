import Vue from 'vue'

//引入vuex用来存储全局变量和方法
import Vuex from 'vuex'

//注册vuex
Vue.use(Vuex)

//导出vuex.store方便外界调用
export default new Vuex.Store({
  //全局变量列表
  state: {
    //请求接口地址
    //api: 'http://localhost:8088/dev-api/system/',
    //imgApi: 'http://localhost:8088/dev-api',
    api: 'https://songshu.soojt.com/dev-api/system/',
    imgApi: 'https://songshu.soojt.com/dev-api',
    //当前手机屏幕宽度
    pwidth: 0,
    //当前手机屏幕高度
    pheight: 0,
    //记录用户信息
    userInfo: '',
    //定时器相关状态
    updateTimer: null,
    isTimerRunning: false,
    subjectId: 1,
    navigation: [
      {
        id: 1,
        title: "广西-高等教育心理学",
        name: "高等教育心理学"
      }, {
        id: 2,
        title: "广西-高等教育学",
        name: "高等教育学"
      }, {
        id: 3,
        title: "广西-高等教育法规",
        name: "高等教育法规"
      }, {
        id: 4,
        title: "广西-高校教师职业道德修养",
        name: "高校教师职业道德修养"
      },
    ],
    collectList: [],
    noteList: [],
    answerList: [],
    exChangeList: [],
    answerTimeList: []
  },	//全局方法
  mutations: {
    //更新用户信息的方法
    updateUserInfo (state, userInfo) {
      //将全局变量userInfo赋值为新传入的用户信息
      state.userInfo = userInfo
    },

    updatecollectList (state, collectList) {
      state.collectList = collectList
    },

    updatenoteList (state, noteList) {
      state.noteList = noteList
    },

    updateAnswerList (state, answerList) {
      state.answerList = answerList
    },

    updateexChangeList (state, exChangeList) {
      state.exChangeList = exChangeList
    },

    updateAnswerTimeList (state, answerTimeList) {
      state.answerTimeList = answerTimeList
    },

    //定时器管理的mutations
    setUpdateTimer (state, timer) {
      state.updateTimer = timer
    },

    setTimerStatus (state, status) {
      state.isTimerRunning = status
    },

    clearUpdateTimer (state) {
      if (state.updateTimer) {
        clearInterval(state.updateTimer)
        state.updateTimer = null
      }
      state.isTimerRunning = false
    },

    //更新usetime字段
    updateUserTime (state) {
      if (state.userInfo && typeof state.userInfo === 'object') {
        // 如果usetime不存在，初始化为0
        if (!state.userInfo.usetime) {
          state.userInfo.usetime = 0
        }
        // 每次增加15秒
        state.userInfo.usetime += 1
      }
    }
  },

  //全局actions
  actions: {
    //启动定时器
    startUpdateTimer ({ commit, state }) {
      // 如果定时器已经在运行，先清除
      if (state.isTimerRunning) {
        commit('clearUpdateTimer')
      }

      // 检查是否有用户信息
      if (!state.userInfo || state.userInfo === '') {
        console.log('没有用户信息，无法启动定时器')
        return
      }

      const timer = setInterval(() => {
        // 更新本地usetime
        commit('updateUserTime')

        // 发送请求更新服务器
        const api = state.api + 'userinfo'
        const userInfo = { ...state.userInfo }

        uni.request({
          url: api,
          method: "PUT",
          data: userInfo,
          success: (res) => {
            console.log('用户使用时间更新成功:', res)
            console.log('当前usetime:', userInfo.usetime)
          },
          fail: (err) => {
            console.error('用户使用时间更新失败:', err)
          }
        })
      }, 15000) // 15秒 = 15000毫秒

      commit('setUpdateTimer', timer)
      commit('setTimerStatus', true)
      console.log('用户使用时间定时器已启动')
    },

    //停止定时器
    stopUpdateTimer ({ commit }) {
      commit('clearUpdateTimer')
      console.log('用户使用时间定时器已停止')
    },

    /**
     * 获取用户收藏列表
     * @param {Object} context Vuex context
     * @returns {Promise<Array>} 收藏列表
     */
    async getCollectList ({ state }) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'collect/list_union';
        const userInfo = state.userInfo;

        // 检查用户是否登录
        if (!userInfo || userInfo === '') {
          console.log('用户未登录，无法获取收藏');
          resolve([]);
          return;
        }

        uni.request({
          url: api,
          method: "GET",
          data: {
            userWxid: userInfo.user_wxid,
            pageNum: 1,
            pageSize: 5000
          },
          success (res) {
            try {
              console.log('获取收藏成功:', res);
              const collectData = res.data && res.data.rows || [];
              collectData.forEach(x => {
                if (typeof x.option === 'string') {
                  try {
                    x.option = JSON.parse(x.option);
                  } catch (e) {
                    x.option = {};
                  }
                }
              })
              resolve(collectData);
            } catch (e) {
              console.error('处理收藏数据出错:', e);
              resolve([]);
            }
          },
          fail (err) {
            console.error('获取收藏失败:', err);
            resolve([]);
          }
        });
      });
    },

    /**
     * 添加收藏
     * @param {Object} context Vuex context
     * @param {Object} item 要收藏的项目
     */
    async addCollectItem ({ state }, item) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'collect';
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "POST",
          data: {
            ...item
          },
          success (res) {
            console.log('添加收藏成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('添加收藏失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 删除收藏
     * @param {Object} context Vuex context
     * @param {string|number} collectId 收藏ID
     */
    async removeCollectItem ({ state }, collectId) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'collect/' + collectId;
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "DELETE",
          success (res) {
            console.log('删除收藏成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('删除收藏失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 获取用户笔记列表
     * @param {Object} context Vuex context
     * @returns {Promise<Array>} 笔记列表
     */
    async getNoteList ({ state }) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'note/list_union';
        const userInfo = state.userInfo;

        // 检查用户是否登录
        if (!userInfo || userInfo === '') {
          console.log('用户未登录，无法获取笔记');
          resolve([]);
          return;
        }

        uni.request({
          url: api,
          method: "GET",
          data: {
            userWxid: userInfo.user_wxid,
            pageNum: 1,
            pageSize: 5000
          },
          success (res) {
            console.log('获取笔记成功:', res);
            const noteData = res.data.rows || [];
            resolve(noteData);
          },
          fail (err) {
            console.error('获取笔记失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 更新笔记
     * @param {Object} context Vuex context
     * @param {Object} item 要更新的笔记
     */
    async updateNoteItem ({ state }, item) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'note';
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "PUT",
          data: {
            ...item
          },
          success (res) {
            console.log('添加笔记成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('添加笔记失败:', err);
            reject(err);
          }
        });
      });
    },

    async addNoteItem ({ state }, item) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'note';
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "POST",
          data: {
            ...item
          },
          success (res) {
            console.log('添加笔记成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('添加笔记失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 删除笔记
     * @param {Object} context Vuex context
     * @param {string|number} noteId 笔记ID
     */
    async removeNoteItem ({ state }, noteId) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'note/' + noteId;
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "DELETE",
          success (res) {
            console.log('删除笔记成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('删除笔记失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 获取用户答题记录列表
     * @param {Object} context Vuex context
   * @param {number} recordstate 错题id
     * @returns {Promise<Array>} 答题记录列表
     */
    async getAnswerRecordList ({ state }, recordstate) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'record/list_union';
        const userInfo = state.userInfo;
        const data = {
          userWxid: userInfo.user_wxid,
          subjectId: state.subjectId,
          pageNum: 1,
          pageSize: 5000
        }
        if (recordstate != undefined) {
          data.recordstate = recordstate
          delete data.subjectId
        }

        // 检查用户是否登录
        if (!userInfo || userInfo === '') {
          console.log('用户未登录，无法获取答题记录');
          resolve([]);
          return;
        }

        uni.request({
          url: api,
          method: "GET",
          data: data,
          success (res) {
            try {
              console.log('获取答题记录成功:', res);
              const rows = res.data && res.data.rows || [];
              rows.forEach(q => {
                try {
                  if (q.type === 'multiple' && typeof q.answer === 'string') { q.answer = q.answer.split('') }
                  else if (q.type === 'fill' && typeof q.answer === 'string') { q.answer = JSON.parse(q.answer) }
                  if (typeof q.option === 'string') { q.option = JSON.parse(q.option) }
                } catch (e) {
                  console.error('解析答题记录字段出错:', e, q);
                  if (!q.option || typeof q.option === 'string') q.option = {};
                  if (q.type === 'multiple' && !Array.isArray(q.answer)) q.answer = [];
                  if (q.type === 'fill' && !Array.isArray(q.answer)) q.answer = [];
                }
              })
              resolve(rows);
            } catch (e) {
              console.error('处理答题记录数据出错:', e);
              resolve([]);
            }
          },
          fail (err) {
            console.error('获取答题记录失败:', err);
            resolve([]);
          }
        });
      });
    },

    /**
     * 新增答题记录
     * @param {Object} context Vuex context
     * @param {Object} item 要新增的答题记录
     */
    async addAnswerRecordItem ({ state }, item) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'record';

        // 删除 isCommit 属性
        if (userInfo && state.userInfo.isCommit !== undefined) {
          delete state.userInfo.isCommit;
        }
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "POST",
          data: {
            ...item
          },
          success (res) {
            console.log('新增答题记录成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('新增答题记录失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 更新答题记录
     * @param {Object} context Vuex context
     * @param {Object} item 要更新的答题记录
     */
    async updateAnswerRecordItem ({ state }, item) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'record';
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "PUT",
          data: {
            ...item
          },
          success (res) {
            console.log('更新答题记录成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('更新答题记录失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 删除答题记录
     * @param {Object} context Vuex context
     * @param {string|number} answerRecordId 答题记录ID
     */
    async removeAnswerRecordItem ({ state }, answerRecordId) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'record/' + answerRecordId;
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "DELETE",
          success (res) {
            console.log('删除答题记录成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('删除答题记录失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 获取用户兑换列表
     * @param {Object} context Vuex context
     * @param {Object} item 答题请求参数
     * @returns {Promise<Array>} 兑换列表
     */
    async getexChangeList ({ state }, item) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'exchange/list_union';
        const userInfo = state.userInfo;

        // 检查用户是否登录
        if (!userInfo || userInfo === '') {
          console.log('用户未登录，无法兑换列表');
          resolve([]);
          return;
        }

        uni.request({
          url: api,
          method: "GET",
          data: {
            ...item
          },
          success (res) {
            console.log('获取兑换列表成功:', res);
            const exData = res.data.rows || [];
            exData.forEach(x => {
              x.exTime = x.exTime ? x.exTime.replace('T', ' ').substring(0, 19) : '';
            })

            resolve(exData);
          },
          fail (err) {
            console.error('获取兑换列表失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 新增兑换记录
     * @param {Object} context Vuex context
     * @param {Object} item 要新增的兑换记录
     */
    async addExchangeItem ({ state }, item) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'exchange';

        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "POST",
          data: {
            ...item
          },
          success (res) {
            console.log('新增兑换记录成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('新增兑换记录失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 更新兑换记录
     * @param {Object} context Vuex context
     * @param {Object} item 要更新的兑换记录
     */
    async updateExchangeItem ({ state }, item) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'exchange';
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "PUT",
          data: {
            ...item
          },
          success (res) {
            console.log('更新兑换记录成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('更新兑换记录失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 获取用户答题时间列表
     * @param {Object} context Vuex context
     * @returns {Promise<Array>} 答题时间列表
     */
    async getAnswerTimeList ({ state }) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'answertime/list_union';
        const userInfo = state.userInfo;

        // 检查用户是否登录
        if (!userInfo || userInfo === '') {
          console.log('用户未登录，无法获取答题时间');
          resolve([]);
          return;
        }

        uni.request({
          url: api,
          method: "GET",
          data: {
            userWxid: userInfo.user_wxid,
            pageNum: 1,
            pageSize: 5000
          },
          success (res) {
            console.log('获取答题时间成功:', res);
            const answerTimeData = res.data.rows || [];
            resolve(answerTimeData);
          },
          fail (err) {
            console.error('获取答题时间失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 新增答题时间记录
     * @param {Object} context Vuex context
     * @param {Object} item 要新增的答题时间记录
     */
    async addAnswerTimeItem ({ state }, item) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'answertime';
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "POST",
          data: {
            ...item
          },
          success (res) {
            console.log('新增答题时间记录成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('新增答题时间记录失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 更新答题时间记录
     * @param {Object} context Vuex context
     * @param {Object} item 要更新的答题时间记录
     */
    async updateAnswerTimeItem ({ state }, item) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'answertime';
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "PUT",
          data: {
            ...item
          },
          success (res) {
            console.log('更新答题时间记录成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('更新答题时间记录失败:', err);
            reject(err);
          }
        });
      });
    },

    /**
     * 删除答题时间记录
     * @param {Object} context Vuex context
     * @param {string|number} answerTimeId 答题时间记录ID
     */
    async removeAnswerTimeItem ({ state }, answerTimeId) {
      return new Promise((resolve, reject) => {
        const api = state.api + 'answertime/' + answerTimeId;
        const userInfo = state.userInfo;

        if (!userInfo || userInfo === '') {
          reject(new Error('用户未登录'));
          return;
        }

        uni.request({
          url: api,
          method: "DELETE",
          success (res) {
            console.log('删除答题时间记录成功:', res);
            resolve(res.data);
          },
          fail (err) {
            console.error('删除答题时间记录失败:', err);
            reject(err);
          }
        });
      });
    },

  },

  //获取变量
  getters: {
    navigation (state) {
      return state.navigation
    },
    keynote (state) {
      return state.keynote
    }, member (state) {
      return state.member
    },
    //获取定时器状态
    isTimerRunning (state) {
      return state.isTimerRunning
    }
  }

})