import { baseRequest } from '@/utils/request'

export const getChallenge = async () => baseRequest.get('/api/security/captcha/challenge')
