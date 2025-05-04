<template>
  <view class="container" :style="{minHeight:bghigth+'px'}">
    <!-- 顶部选项 -->
    <view class="tabs">
      <view v-for="(tab, index) in tabs"
            :key="index"
            class="tab"
            :class="{ active: activeTab === index }"
            @click="switchTab(index)">
        {{ tab }}
      </view>
    </view>

    <!-- 答题页面 -->
    <view v-if="activeTab === 0"
          class="practice-mode">
	  <view class="body">
		  <view class="question-number">第 {{ currentQuestionIndex + 1 }}/{{ questions.length }} 题</view>
		  <view class="question-type">{{ typeName }}</view>
		  <view class="question">{{ currentQuestion.question }}</view>
		  <view class="options">
		    <!-- 单选题和多选题 -->
		    <view v-if="['single', 'multiple'].includes(currentQuestion.type)"
		          v-for="(option, index) in currentQuestion.options"
		          :key="index"
		          class="option"
		          :class="[isOptionSelected(index)?'selected':'', isOptionSelected(index) && currentAnswer(currentQuestion.id).state==0?'error':'']"
		          @click="toggleOption(index)">
		  		  {{ getOptionLetter(index) }}.
		      {{ option }}
		    </view>
		    <!-- 判断题 -->
		    <view v-if="currentQuestion.type === 'judge'">
		      <view class="option"
		            :class="[isOptionSelected(0)?'selected':'', isOptionSelected(0) && currentAnswer(currentQuestion.id).state==0?'error':'']"
		            @click="toggleOption(0)">
		        正确
		      </view>
		      <view class="option"
		            :class="[isOptionSelected(1)?'selected':'', isOptionSelected(1) && currentAnswer(currentQuestion.id).state==0?'error':'']"
		            @click="toggleOption(1)">
		        错误
		      </view>
		    </view>
		    <!-- 填空题 -->
		    <view v-if="currentQuestion.type === 'fill'">
		      <input v-model="currentAnswer(currentQuestion.id).answer"
		             placeholder="请输入答案"
		             class="fill-input" />
		    </view>
		  </view>
		  <view class="submit-btn" @click="checkAnswer(currentQuestion.id)" v-show="currentAnswer(currentQuestion.id).state==2">提交答案</view>
		  <view class="submit-btn" v-show="currentAnswer(currentQuestion.id).state!=2" @click="again(currentQuestion.id)">重答此题</view>
		  <view class="ans" v-if="currentAnswer(currentQuestion.id).state!=2">
		  	   <view class="ansitem">正确答案: {{ getAnswer(currentQuestion.answer) }}</view>
			   <view class="ansitem">你的答案: {{ getAnswer(currentAnswer(currentQuestion.id).answer) }} </view>
		  </view>
	  </view>
      
	  <view class="explanation"  v-show="currentAnswer(currentQuestion.id).state!=2">
		  <view class="extitle">解析: </view>
		  <view class="excontent">{{ currentQuestion.explanation }}</view>
	  </view>
	  <view class="explanation"  v-show="currentAnswer(currentQuestion.id).state!=2">
	  		  <view class="extitle">写笔记: </view>
	  		  <textarea v-model="studyNotes"
	  		            placeholder="请输入笔记"
	  		            class="notes"></textarea>
	  </view>
    </view>

    <!-- 背题页面 -->
    <view v-else-if="activeTab === 1"
          class="study-mode">
	  <view class="body">
      <view class="question-number">第 {{ currentQuestionIndex + 1 }}/{{ questions.length }} 题</view>
      <view class="question-type">{{ typeName }}</view>
      <view class="question">{{ currentQuestion.question }}</view>
      <view class="options">
        <!-- 单选题和多选题 -->
        <view v-if="['single', 'multiple'].includes(currentQuestion.type)"
              v-for="(option, index) in currentQuestion.options"
              :key="index"
              class="option"
              :class="{ correct: isCorrectOption(index) }">
		  {{ getOptionLetter(index) }}.
          {{ option }}
        </view>
        <!-- 判断题 -->
        <view v-if="currentQuestion.type === 'judge'">
          <view class="option"
                :class="{ correct: isCorrectOption(0) }">
            正确
          </view>
          <view class="option"
                :class="{ correct: isCorrectOption(1) }">
            错误
          </view>
        </view>
        <!-- 填空题 -->
        <view v-if="currentQuestion.type === 'fill'">
			<veiw class="trueanswer">正确答案: </veiw>
          <view class="fill-answer">{{ currentQuestion.answer }}</view>
        </view>
      </view>
	  </view>
      <view class="explanation">
      		  <view class="extitle">解析: </view>
      		  <view class="excontent">{{ currentQuestion.explanation }}</view>
      </view>
      <view class="explanation">
      		  <view class="extitle">写笔记: </view>
      		  <textarea v-model="studyNotes"
      		            placeholder="请输入笔记"
      		            class="notes"></textarea>
      </view>
    </view>

    <!-- 底部三个按钮 -->
    <view class="bottom-buttons">
      <view class="nav-btn"
            @click="prevQuestion"
            :disabled="currentQuestionIndex === 0">
        上一题
      </view>
      <view class="nav-btn"
            @click="nextQuestion"
            :disabled="currentQuestionIndex === questions.length - 1">
        下一题
      </view>
      <view class="favorite-btn"
            :class="{ active: isQuestionFavorited }"
            @click="toggleFavorite">
        {{ isQuestionFavorited ? '取消收藏' : '收藏' }}
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data () {
    return {
      tabs: ['答题', '背题'],
      activeTab: 0,
	  bghigth:0,
      questions: [
        {
		  id:"1",
		  topic_id:"1",
		  chapters_id:'1',
          type: 'single',
          typeName: '单选题',
          question: '以下哪个是编程语言？',
          options: ['HTML', 'CSS', 'JavaScript', 'Photoshop'],
          answer: [2],
          explanation: 'HTML 和 CSS 是标记语言和样式表语言，Photoshop 是图像处理软件，只有 JavaScript 是编程语言。',
        },
        {
		  id:"2",
		  topic_id:"1",
		  chapters_id:'1',
          type: 'multiple',
          typeName: '多选题',
          question: '以下哪些是前端技术？',
          options: ['HTML', 'CSS', 'JavaScript', 'Node.js'],
          answer: [0, 1, 2],
          explanation: 'Node.js 是后端技术，HTML、CSS 和 JavaScript 是前端开发的核心技术。'
        },
        {
		  id:"3",
		  topic_id:"1",
		  chapters_id:'1',
          type: 'judge',
          typeName: '判断题',
          question: 'JavaScript 是一种静态类型语言。',
          answer: [1],
          explanation: 'JavaScript 是动态类型语言，变量类型在运行时确定。'
        },
        {
		  id:"4",
		  topic_id:"1",
		  chapters_id:'1',
          type: 'fill',
          typeName: '填空题',
          question: 'JavaScript 是一种____类型的语言。',
          answer: '动态',
          explanation: 'JavaScript 变量的类型可以在运行时改变，所以是动态类型语言。'
        }
      ],
      currentQuestionIndex: 0,
      userAnswers: [],
      favoriteQuestions: uni.getStorageSync('favoriteQuestions') || [],
      studyNotes: uni.getStorageSync('studyNotes') || '',
	  isAnswered:[
		  {
			  id:"0",
			  user_wxid:"1",
			  quetions_id:"1",
			  state:2,
			  answer:""
		  },{
			  id:"1",
			  user_wxid:"1",
			  quetions_id:"2",
			  state:2,
			  answer:""
		  },{
			  id:"2",
			  user_wxid:"1",
			  quetions_id:"3",
			  state:2,
			  answer:""
		  },{
			  id:"3",
			  user_wxid:"1",
			  quetions_id:"4",
			  state:2,
			  answer:""
		  },
	  ]
    };
  },
  onShow() {
  	//获取页面高度赋值给this.bghigth
  	this.bghigth = this.$store.state.pheight
  },
  computed: {
    currentQuestion () {
      return this.questions[this.currentQuestionIndex];
    },
    isQuestionFavorited () {
      return this.favoriteQuestions.some(question => question === this.currentQuestion);
    },
	typeName(){
		if(this.currentQuestion.type === 'single') return '单选题'
		if(this.currentQuestion.type === 'multiple') return '多选题'
		if(this.currentQuestion.type === 'judge') return '判断题'
		if(this.currentQuestion.type === 'fill') return '填空题'
	}
  },
  methods: {
	  currentAnswer(id){
	  	return this.isAnswered.find(x => x.quetions_id === id)
	  },
	again(id){
		this.currentAnswer(this.currentQuestion.id).answer = undefined
		this.currentAnswer(id).state = 2
		const correctAnswer = this.currentQuestion.answer;
		const sortedCorrectAnswer = Array.isArray(correctAnswer) ? correctAnswer.sort() : [correctAnswer].sort();
	},
	getAnswer(list) {
		
		if(Array.isArray(list) && list.length != 0){
			let str = ""			
			list.forEach(x=>{
				str += String.fromCharCode(65 + x) + " "
			})
			return str;
		}else{
			return list
		}
		
	},getOptionLetter(index) {
	    return String.fromCharCode(65 + index);
	},
    switchTab (index) {
      this.activeTab = index;
    },
    isCorrectOption (index) {
      if (this.currentQuestion.type === 'fill') {
        return false;
      }
      return this.currentQuestion.answer.includes(index);
    },
    toggleOption (index) {
	  if(this.currentAnswer(this.currentQuestion.id).state != 2) return
      if (this.currentQuestion.type === 'single' || this.currentQuestion.type === 'judge') {
        this.currentAnswer(this.currentQuestion.id).answer = [index];
      } else {
        if (!this.currentAnswer(this.currentQuestion.id).answer) {
          this.currentAnswer(this.currentQuestion.id).answer = [];
        }
        const answerIndex = this.currentAnswer(this.currentQuestion.id).answer.indexOf(index);
        if (answerIndex === -1) {
          this.currentAnswer(this.currentQuestion.id).answer.push(index);
        } else {
          this.currentAnswer(this.currentQuestion.id).answer.splice(answerIndex, 1);
        }
      }
		const correctAnswer = this.currentQuestion.answer;
		const sortedCorrectAnswer = Array.isArray(correctAnswer) ? correctAnswer.sort() : [correctAnswer].sort();

    },
    isOptionSelected (index) {
      return this.currentAnswer(this.currentQuestion.id).answer?.includes(index);
    },
    prevQuestion () {
      if (this.currentQuestionIndex > 0) {
        this.currentQuestionIndex--;
        // 切换题目时清空答案
        this.currentAnswer(this.currentQuestion.id).answer = undefined;
      }
    },
    nextQuestion () {
      if (this.currentQuestionIndex < this.questions.length - 1) {
        this.currentQuestionIndex++;
        // 切换题目时清空答案
        this.currentAnswer(this.currentQuestion.id).answer = undefined;
      }
    },
    checkAnswer (id) {
	  if (this.currentAnswer(id).state != 2 ) return
      const userAnswer = this.currentAnswer(this.currentQuestion.id).answer;
      const correctAnswer = this.currentQuestion.answer;
      let isCorrect = false;

      if (this.currentQuestion.type === 'fill') {
        // 去空格验证答案
        isCorrect = userAnswer?.trim() === correctAnswer;
      } else {
        const sortedUserAnswer = Array.isArray(userAnswer) ? userAnswer.sort() : [userAnswer].sort();
        const sortedCorrectAnswer = Array.isArray(correctAnswer) ? correctAnswer.sort() : [correctAnswer].sort();
        isCorrect = JSON.stringify(sortedUserAnswer) === JSON.stringify(sortedCorrectAnswer);
      }

      if (!userAnswer || (Array.isArray(userAnswer) && userAnswer.length === 0) || (this.currentQuestion.type === 'fill' && !userAnswer.trim())) {
        uni.showToast({
          title: '请选择答案',
          icon: 'none'
        });
      } else {
        // 标记该题已提交答案
        if (isCorrect) {
		  this.currentAnswer(id).state = 1;
          uni.showToast({
            title: '回答正确',
            icon: 'success'
          });
          if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex++;
          }
        } else {
			this.currentAnswer(id).state = 0;
          uni.showToast({
            title: '回答错误',
            icon: 'none'
          });
        }
      }
    },
    prevQuestion () {
      if (this.currentQuestionIndex > 0) {
        this.currentQuestionIndex--;
      }
    },
    nextQuestion () {
      if (this.currentQuestionIndex < this.questions.length - 1) {
        this.currentQuestionIndex++;
      }
    },
    toggleFavorite () {
      if (this.isQuestionFavorited) {
        this.favoriteQuestions = this.favoriteQuestions.filter(question => question !== this.currentQuestion);
      } else {
        this.favoriteQuestions.push(this.currentQuestion);
      }
      // 保存收藏数据
      uni.setStorageSync('favoriteQuestions', this.favoriteQuestions);
    },
    saveNotes () {
      // 保存笔记数据
      uni.setStorageSync('studyNotes', this.studyNotes);
    },arraysEqual(arr1, arr2) {
    if (arr1.length !== arr2.length) return false;
    for (let i = 0; i < arr1.length; i++) {
        if (arr1[i] instanceof Object && arr2[i] instanceof Object) {
            const keysA = Object.keys(arr1[i]).sort();
            const keysB = Object.keys(arr2[i]).sort();
            if (keysA.length !== keysB.length || keysA.some((key, idx) => key !== keysB[idx])) {
                return false;
            }
            for (const key of keysA) {
                if (arr1[i][key] !== arr2[i][key]) {
                    return false;
                }
            }
        } else if (arr1[i] !== arr2[i]) {
            return false;
        }
    }

    return true;
}
  },
  watch: {
    studyNotes: {
      handler (newValue) {
        this.saveNotes();
      },
      deep: true
    }
  }
};
</script>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {

	  margin-bottom: 100rpx;
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      cursor: pointer;
		  
		      &.selected {
		        background-color: #86d7cd;
		        color: white;
		      }
			  &.error{
				  background-color: #ff4444 !important; 
			  }
		    }
		    .fill-input {
		      padding: 10px;
		      border-radius: 5px;
		      margin-bottom: 10px;
			  color: gray;
			  background-color: #f9f9f9;
			  font-size: 28rpx;
		    }
		  }
		  .submit-btn {
		    padding: 10px;
		    background-color: #23beae;
		    color: white;
		    text-align: center;
		    border-radius: 5px;
		    cursor: pointer;
		    margin-bottom: 20px;
		  }
		  .ans{
			  display: flex;
			  justify-content: space-between;
			  background-color: #f9f9f9;
			  padding: 20rpx;
			  .ansitem{
				  
			  }
		  }
		  
	  }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
		color: gray;
		font-size: 28rpx;
    }
  }

  .study-mode {
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		  
		      &.correct {
		        background-color: #90ee90;
		      }
		    }
			.trueanswer{
				font-size: 32rpx;
				font-weight: bolder;
			}
		    .fill-answer {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      background-color: #90ee90;
		    }
		  }
	  }
    
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
    	color: gray;
    	font-size: 28rpx;
    }
  }

  .bottom-buttons {
	  background-color: white;
	  margin-top: 100rpx;
	  
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding:10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .favorite-btn.active {
      background-color: #ff4444;
    }
  }
}
</style>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {

	  margin-bottom: 100rpx;
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      cursor: pointer;
		  
		      &.selected {
		        background-color: #86d7cd;
		        color: white;
		      }
		    }
		    .fill-input {
		      padding: 10px;
			  background-color: #f9f9f9;
		      border-radius: 5px;
		      margin-bottom: 10px;
		    }
		  }
		  .submit-btn {
		    padding: 10px;
		    background-color: #23beae;
		    color: white;
		    text-align: center;
		    border-radius: 5px;
		    cursor: pointer;
		    margin-bottom: 20px;
		  }
		  .ans{
			  display: flex;
			  justify-content: space-between;
			  background-color: #f9f9f9;
			  padding: 20rpx;
			  .ansitem{
				  
			  }
		  }
		  
	  }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
		color: gray;
		font-size: 28rpx;
    }
  }

  .study-mode {
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		  
		      &.correct {
		        background-color: #90ee90;
		      }
		    }
		    .fill-answer {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      background-color: #90ee90;
		    }
		  }
	  }
    
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
    	color: gray;
    	font-size: 28rpx;
    }
  }

  .bottom-buttons {
	  background-color: white;
	  margin-top: 100rpx;
	  
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding:10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .favorite-btn.active {
      background-color: #ff4444;
    }
  }
}
</style>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {

	  margin-bottom: 100rpx;
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      cursor: pointer;
		  
		      &.selected {
		        background-color: #86d7cd;
		        color: white;
		      }
		    }
		    .fill-input {
		      padding: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      margin-bottom: 10px;
		    }
		  }
		  .submit-btn {
		    padding: 10px;
		    background-color: #23beae;
		    color: white;
		    text-align: center;
		    border-radius: 5px;
		    cursor: pointer;
		    margin-bottom: 20px;
		  }
		  .ans{
			  display: flex;
			  justify-content: space-between;
			  background-color: #f9f9f9;
			  padding: 20rpx;
			  .ansitem{
				  
			  }
		  }
		  
	  }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
		color: gray;
		font-size: 28rpx;
    }
  }

  .study-mode {
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		  
		      &.correct {
		        background-color: #90ee90;
		      }
		    }
		    .fill-answer {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      background-color: #90ee90;
		    }
		  }
	  }
    
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
    	color: gray;
    	font-size: 28rpx;
    }
  }

  .bottom-buttons {
	  background-color: white;
	  margin-top: 100rpx;
	  
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding:10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .favorite-btn.active {
      background-color: #ff4444;
    }
  }
}
</style>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {

	  margin-bottom: 100rpx;
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      cursor: pointer;
		  
		      &.selected {
		        background-color: #86d7cd;
		        color: white;
		      }
		    }
		    .fill-input {
		      padding: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      margin-bottom: 10px;
		    }
		  }
		  .submit-btn {
		    padding: 10px;
		    background-color: #23beae;
		    color: white;
		    text-align: center;
		    border-radius: 5px;
		    cursor: pointer;
		    margin-bottom: 20px;
		  }
		  .ans{
			  display: flex;
			  justify-content: space-between;
			  background-color: #f9f9f9;
			  padding: 20rpx;
			  .ansitem{
				  
			  }
		  }
		  
	  }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
		color: gray;
		font-size: 28rpx;
    }
  }

  .study-mode {
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		  
		      &.correct {
		        background-color: #90ee90;
		      }
		    }
		    .fill-answer {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      background-color: #90ee90;
		    }
		  }
	  }
    
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
    	color: gray;
    	font-size: 28rpx;
    }
  }

  .bottom-buttons {
	  background-color: white;
	  margin-top: 100rpx;
	  
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding:10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .favorite-btn.active {
      background-color: #ff4444;
    }
  }
}
</style>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {

	  margin-bottom: 100rpx;
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      cursor: pointer;
		  
		      &.selected {
		        background-color: #86d7cd;
		        color: white;
		      }
		    }
		    .fill-input {
		      padding: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      margin-bottom: 10px;
		    }
		  }
		  .submit-btn {
		    padding: 10px;
		    background-color: #23beae;
		    color: white;
		    text-align: center;
		    border-radius: 5px;
		    cursor: pointer;
		    margin-bottom: 20px;
		  }
		  .ans{
			  display: flex;
			  justify-content: space-between;
			  background-color: #f9f9f9;
			  padding: 20rpx;
			  .ansitem{
				  
			  }
		  }
		  
	  }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
		color: gray;
		font-size: 28rpx;
    }
  }

  .study-mode {
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		  
		      &.correct {
		        background-color: #90ee90;
		      }
		    }
		    .fill-answer {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      background-color: #90ee90;
		    }
		  }
	  }
    
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
    	color: gray;
    	font-size: 28rpx;
    }
  }

  .bottom-buttons {
	  background-color: white;
	  margin-top: 100rpx;
	  
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding:10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .favorite-btn.active {
      background-color: #ff4444;
    }
  }
}
</style>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {

	  margin-bottom: 100rpx;
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      cursor: pointer;
		  
		      &.selected {
		        background-color: #86d7cd;
		        color: white;
		      }
		    }
		    .fill-input {
		      padding: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      margin-bottom: 10px;
		    }
		  }
		  .submit-btn {
		    padding: 10px;
		    background-color: #23beae;
		    color: white;
		    text-align: center;
		    border-radius: 5px;
		    cursor: pointer;
		    margin-bottom: 20px;
		  }
		  .ans{
			  display: flex;
			  justify-content: space-between;
			  background-color: #f9f9f9;
			  padding: 20rpx;
			  .ansitem{
				  
			  }
		  }
		  
	  }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
		color: gray;
		font-size: 28rpx;
    }
  }

  .study-mode {
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		  
		      &.correct {
		        background-color: #90ee90;
		      }
		    }
		    .fill-answer {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      background-color: #90ee90;
		    }
		  }
	  }
    
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
    	color: gray;
    	font-size: 28rpx;
    }
  }

  .bottom-buttons {
	  background-color: white;
	  margin-top: 100rpx;
	  
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding:10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .favorite-btn.active {
      background-color: #ff4444;
    }
  }
}
</style>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {

	  margin-bottom: 100rpx;
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      cursor: pointer;
		  
		      &.selected {
		        background-color: #86d7cd;
		        color: white;
		      }
		    }
		    .fill-input {
		      padding: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      margin-bottom: 10px;
		    }
		  }
		  .submit-btn {
		    padding: 10px;
		    background-color: #23beae;
		    color: white;
		    text-align: center;
		    border-radius: 5px;
		    cursor: pointer;
		    margin-bottom: 20px;
		  }
		  .ans{
			  display: flex;
			  justify-content: space-between;
			  background-color: #f9f9f9;
			  padding: 20rpx;
			  .ansitem{
				  
			  }
		  }
		  
	  }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
		color: gray;
		font-size: 28rpx;
    }
  }

  .study-mode {
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		  
		      &.correct {
		        background-color: #90ee90;
		      }
		    }
		    .fill-answer {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      background-color: #90ee90;
		    }
		  }
	  }
    
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
    	color: gray;
    	font-size: 28rpx;
    }
  }

  .bottom-buttons {
	  background-color: white;
	  margin-top: 100rpx;
	  
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding:10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .favorite-btn.active {
      background-color: #ff4444;
    }
  }
}
</style>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {

	  margin-bottom: 100rpx;
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      cursor: pointer;
		  
		      &.selected {
		        background-color: #86d7cd;
		        color: white;
		      }
		    }
		    .fill-input {
		     padding: 10px;
		     background-color: #f9f9f9;
		     border-radius: 5px;
		     margin-bottom: 10px;
		    }
		  }
		  .submit-btn {
		    padding: 10px;
		    background-color: #23beae;
		    color: white;
		    text-align: center;
		    border-radius: 5px;
		    cursor: pointer;
		    margin-bottom: 20px;
		  }
		  .ans{
			  display: flex;
			  justify-content: space-between;
			  background-color: #f9f9f9;
			  padding: 20rpx;
			  .ansitem{
				  
			  }
		  }
		  
	  }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
		color: gray;
		font-size: 28rpx;
    }
  }

  .study-mode {
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		  
		      &.correct {
		        background-color: #90ee90;
		      }
		    }
		    .fill-answer {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      background-color: #90ee90;
		    }
		  }
	  }
    
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
    	color: gray;
    	font-size: 28rpx;
    }
  }

  .bottom-buttons {
	  background-color: white;
	  margin-top: 100rpx;
	  
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding:10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .favorite-btn.active {
      background-color: #ff4444;
    }
  }
}
</style>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {

	  margin-bottom: 100rpx;
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      cursor: pointer;
		  
		      &.selected {
		        background-color: #86d7cd;
		        color: white;
		      }
		    }
		    .fill-input {
		      padding: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      margin-bottom: 10px;
		    }
		  }
		  .submit-btn {
		    padding: 10px;
		    background-color: #23beae;
		    color: white;
		    text-align: center;
		    border-radius: 5px;
		    cursor: pointer;
		    margin-bottom: 20px;
		  }
		  .ans{
			  display: flex;
			  justify-content: space-between;
			  background-color: #f9f9f9;
			  padding: 20rpx;
			  .ansitem{
				  
			  }
		  }
		  
	  }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
		color: gray;
		font-size: 28rpx;
    }
  }

  .study-mode {
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		  
		      &.correct {
		        background-color: #90ee90;
		      }
		    }
		    .fill-answer {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      background-color: #90ee90;
		    }
		  }
	  }
    
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
    	color: gray;
    	font-size: 28rpx;
    }
  }

  .bottom-buttons {
	  background-color: white;
	  margin-top: 100rpx;
	  
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding:10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .favorite-btn.active {
      background-color: #ff4444;
    }
  }
}
</style>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab {
      flex: 1;
      text-align: center;
      padding: 10px;
      border-bottom: 2px solid #eee;
      cursor: pointer;

      &.active {
        border-color: #23beae;
        color: #23beae;
      }
    }
  }

  .practice-mode {

	  margin-bottom: 100rpx;
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      cursor: pointer;
		  
		      &.selected {
		        background-color: #86d7cd;
		        color: white;
		      }
		    }
		    .fill-input {
		      padding: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      margin-bottom: 10px;
		    }
		  }
		  .submit-btn {
		    padding: 10px;
		    background-color: #23beae;
		    color: white;
		    text-align: center;
		    border-radius: 5px;
		    cursor: pointer;
		    margin-bottom: 20px;
		  }
		  .ans{
			  display: flex;
			  justify-content: space-between;
			  background-color: #f9f9f9;
			  padding: 20rpx;
			  .ansitem{
				  
			  }
		  }
		  
	  }
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
		color: gray;
		font-size: 28rpx;
    }
  }

  .study-mode {
	  .body{
		  padding: 20rpx;
		  border-radius:0 0 10rpx 10rpx ;
		  background-color: white;
		  margin-bottom: 20rpx;
		  .question-number {
		    margin-bottom: 10px;
		    color: #666;
		  }
		  .question-type {
		    font-weight: bold;
		    margin-bottom: 10px;
		  }
		  .question {
		    font-size: 18px;
		    margin-bottom: 20px;
		  }
		  .options {
		    .option {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		  
		      &.correct {
		        background-color: #90ee90;
		      }
		    }
		    .fill-answer {
		      padding: 10px;
		      margin-bottom: 10px;
		      background-color: #f9f9f9;
		      border-radius: 5px;
		      background-color: #90ee90;
		    }
		  }
	  }
    
    .explanation {
      background-color: white;
      border-radius: 10rpx;
      margin-bottom: 20rpx;
      padding: 20rpx;
      .extitle{
    	  font-weight: bolder;
      }
      .excontent{
    	  margin-top: 10rpx;
    	  text-indent: 2em;
    	  font-size: 28rpx;
    	  color: gray;
      }
    }
    .notes {
    	width: auto;
    	height: 80rpx;
    	margin: 20rpx 0;
    	padding: 10rpx;
        background-color: #f9f9f9;
    	border-radius: 10rpx;
    	color: gray;
    	font-size: 28rpx;
    }
  }

  .bottom-buttons {
	  background-color: white;
	  margin-top: 100rpx;
	  
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    justify-content: space-around;
    padding:10rpx 20px;

    .nav-btn,
    .favorite-btn {
      padding: 10px 20px;
      background-color: #23beae;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }

    .favorite-btn.active {
      background-color: #ff4444;
    }
  }
}
</style>

<style lang="scss">
.container {
  background-color: #f0f0f0;
  padding: 10px;

  .tabs {
    display: flex;
	background-color: white;
	border-radius: 10rpx;

    .tab