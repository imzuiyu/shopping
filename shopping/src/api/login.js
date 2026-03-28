// 此处存放有关登录的请求
import request from '@/utils/request'
// 图形验证码请求
export const getPicCode = () => {
  return request.get('/captcha/image') // 记得返回
}

// 短信验证码请求
export const getMsgCode = (captchaCode, captchaKey, mobile) => {
  return request.post('/captcha/sendSmsCaptcha', {
    form: {
      captchaCode,
      captchaKey,
      mobile
    }
  })
}

// 登录请求
export const codeLogin = (mobile, smsCode) => {
  return request.post('/passport/login', {
    // 如果要写请求头
    // Headers: {
    //   platform: 'H5'
    // },
    // body参数
    form: {
      isParty: false,
      mobile,
      partyData: {},
      smsCode
    }
  })
}
