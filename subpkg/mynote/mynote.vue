<template>
  <view class="content"
        :style="{minHeight:bghigth+'px'}">
    <!-- 导航菜单 -->
    <view class="maxtop">
      <view class="orderType">
        <view class="item"
              :class="[item.type===currentType?'select':'']"
              v-for="(item,i) in question"
              :key="i"
              @click="orderChange(item.type)">{{ item.name }}</view>
      </view>

      <view class="topic"
            v-for="(item,i) in noteList"
            v-if="currentType=='all' || currentType==item.type">
        <view class="top">
          <veiw class="title">
            <rich-text :nodes="item.question"></rich-text>
          </veiw>
          <view class="bottom">
            <view class="b-item">题目类型：{{ questionType(item.type) }}</view>
            <!-- 单选题 -->
            <view v-if="item.type === 'single'"
                  v-for="(value, key) in item && item.option"
                  :key="key"
                  class="b-item"
                  :class="[key === item.answer?'selected':'gray']">
              {{ key }}.
              {{ value }}
            </view>
            <!-- 多选题 -->
            <view v-if="item.type === 'multiple'"
                  v-for="(value, key) in item && item.option"
                  :key="key"
                  class="b-item"
                  :class="[item.answer.includes(key)?'selected':'gray']">
              {{ key }}.
              {{ value }}
            </view>
            <!-- 判断题 -->
            <view class="b-item"
                  v-if="item.type === 'judge'">
              <view class="b-item"
                    :class="[item.answer==='正确'?'selected':'gray']">
                正确
              </view>
              <view class="b-item"
                    :class="[item.answer==='错误'?'selected':'gray']">
                错误
              </view>
            </view>
            <!-- 填空题 -->
            <view v-if="item.type === 'fill'"
                  class="b-item"
                  v-for="n in item.option.count"
                  :key="n">
              <view class="b-item"
                    :class="[item.answer?'selected':'']">
                {{n+1}}、{{item.answer[n]}}
              </view>
            </view>
            <view class="b-item">正确答案：{{item.answer}}</view>
            <view class="b-item">解析：{{item.explanation || '暂无解析'}}</view>
            <view class="b-item">
              我的笔记：
              <textarea v-model="item.content"
                        placeholder="请输入笔记内容..."
                        class="note-textarea"
                        auto-height
                        maxlength="500" />
            </view>
            <view class="b-item">来源于：{{item.title}}</view>
            <view class="note-actions">
              <button class="edit-btn"
                      @click="saveNote(item)">保存笔记</button>
              <button class="delete-btn"
                      @click="deleteNote(item)">删除笔记</button>
            </view>
          </view>
        </view>
      </view>
      <!-- 如果用户没有订单则显示以下提示 -->
      <view class="noOrder"
            v-if="noteList.filter(item => currentType === 'all' || currentType === item.type).length === 0">
        <image class="icon"
               src="../../static/images/404.png"
               mode="widthFix"></image>
      </view>

    </view>

  </view>
</template>

<script>
export default {
  data () {
    return {
      bghigth: 0,
      currentType: 'all',
      question: [
        {
          id: 0,
          name: '全部',
          type: 'all'
        }, {
          id: 1,
          name: '单选题',
          type: 'single'
        }, {
          id: 2,
          name: '多选题',
          type: 'multiple'
        }, {
          id: 3,
          name: '判断题',
          type: 'judge'
        }, {
          id: 4,
          name: '填空题',
          type: 'fill'
        },
      ],
      noteList: []
    };
  },
  onShow () {
    //获取页面高度赋值给this.bghigth
    this.bghigth = uni.getSystemInfoSync().windowHeight

    this.getNote()
  },
  methods: {
    getNote () {
      uni.showLoading({
        title: '加载中...'
      })
      let that = this
      let api = this.$store.state.api + 'note/list_union'
      // 请求章节练习数据
      uni.request({
        url: api,
        method: 'GET',
        data: {
          pageNum: 1,
          pageSize: 1000,
          userWxid: that.$store.state.userInfo.user_wxid
        },
        success: (res) => {
          // 如果 option 是 JSON 字符串
          that.noteList = res.data.rows;
          that.noteList = that.noteList.map(q => {
            if (q.type === 'fill' && typeof q.answer === 'string') {
              try {
                q.answer = JSON.parse(q.answer);
              } catch (e) {
                q.answer = [];
              }
            }
            // 如果 option 是 JSON 字符串
            let optionObj = q.option;
            if (typeof optionObj === 'string') {
              try {
                optionObj = JSON.parse(optionObj);
              } catch (e) {
                optionObj = {};
              }
            }
            return {
              ...q,
              option: optionObj
            };
          });
          console.log(that.noteList)
        },
        fail: (err) => {
          console.error('请求失败:', err);
        }
      });
      uni.hideLoading()
    }, questionType (type) {
      let typeName = type || '';
      if (typeName === 'single') return '单选题'
      if (typeName === 'multiple') return '多选题'
      if (typeName === 'judge') return '判断题'
      if (typeName === 'fill') return '填空题'
    }, orderChange (type) {
      this.currentType = type
    }, saveNote (item) {
      let that = this
      let newNote = {
        content: item.content,
        id: item.id,
        questionsId: item.questionsId,
        userWxid: item.userWxid,
      }
      let api = this.$store.state.api + 'note'
      // 保存笔记到后端
      uni.request({
        url: api,
        method: 'PUT',
        data: newNote,
        success: (res) => {
          that.getNote()
          uni.showToast({
            title: '保存成功',
            icon: 'success'
          });
          console.log(that.noteList)
        },
        fail: (err) => {
          console.error('请求失败:', err);
        },
      });
    }, deleteNote (item) {
      let that = this
      let api = this.$store.state.api + 'note/'
      uni.showModal({
        title: '提示',
        content: '确定要删除这条笔记吗？',
        success: (res) => {
          if (res.confirm) {
            // 删除笔记逻辑
            uni.request({
              url: api + item.id,
              method: 'DELETE',
              success: (res) => {
                uni.showToast({
                  title: '删除成功',
                  icon: 'success'
                });
                that.getNote()
              },
              fail: (err) => {
                console.error('请求失败:', err);
              },
            });
          }
        }
      });
    }
  }
}
</script>

<style lang="scss">
.content {
  background-color: #f0f0f0;
  padding-bottom: 20rpx;
  .maxtop {
    .orderType {
      margin-top: 20rpx;
      background-color: white;
      display: flex;
      justify-content: space-around;
      padding-bottom: 20rpx;

      .item {
        width: 15%;
        height: 50rpx;
        text-align: center;
        color: gray;
      }
      .select {
        border-bottom: #86d7cd 5rpx solid;
        color: #86d7cd;
      }
    }
    .topic {
      margin: 20rpx;
      padding: 20rpx;
      background-color: white;
      border-radius: 10rpx;
      display: flex;
      .top {
        width: 100%;
        margin-bottom: 10rpx;
        .icon {
          width: 35rpx;
          height: 35rpx;
          margin-right: 10rpx;
        }
        .title {
          display: flex;
          align-items: center;
        }
      }

      .quick {
        width: 100rpx;
        height: 100rpx;
      }

      .bottom {
        margin-top: 10rpx;
        color: gray;
        font-size: 26rpx;
        flex-direction: column;

        .b-item {
          margin-top: 20rpx;
          &.selected {
            background-color: #86d7cd;
            color: white;
            padding: 10rpx;
            border-radius: 10rpx;
          }
          &.gray {
            background-color: #f0f0f0;
            color: black;
            padding: 10rpx;
            border-radius: 10rpx;
          }

          .note-textarea {
            width: 100%;
            min-height: 100rpx;
            padding: 10rpx;
            box-sizing: border-box;
            border: 1px solid #ddd;
            border-radius: 8rpx;
            font-size: 28rpx;
            line-height: 1.5;
            margin-top: 10rpx;
          }
        }

        .note-actions {
          display: flex;
          justify-content: flex-end;
          gap: 20rpx;
          margin-top: 20rpx;
        }

        .edit-btn,
        .delete-btn {
          border-radius: 8rpx;
          background-color: #86d7cd;
          color: white;
          font-size: 26rpx;
          border: none;
        }

        .delete-btn {
          background-color: #dc3545;
          color: white;
        }
      }
    }

    .noOrder {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      margin-top: 50rpx;

      .text {
        margin-top: 20rpx;
        font-size: 34rpx;
        color: gray;
      }
    }
  }
}
</style>
