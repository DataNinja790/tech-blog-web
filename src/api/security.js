import { baseRequest } from '@/utils/request'

export const getChallenge = async () => baseRequest.get('/security/captcha/challenge')
