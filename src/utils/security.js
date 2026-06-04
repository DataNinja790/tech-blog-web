let glt = null
const pixels = new Uint8Array(512 * 512 * 4)

/**
 * 封装好的 WebGL 算力矩阵
 * @param {string} seedStr - 后端通过 UUID 或 Redis 下发的随机种子
 * @param {number} difficulty - 碰撞难度（例如 4）
 * @returns {Promise<{nonceX: number, nonceY: number, dynamicSeed: string}>}
 */
export function solveGpuChallenge(seedStr, difficulty = 8) {
  const gly = initialDifficulty()
  const gl = gly.gl
  const program = gly.program
  const width = 512
  const height = 512

  // 获取 Uniform 变量的位置
  const seedLoc = gl.getUniformLocation(program, 'uSeedNumeric')
  const diffLoc = gl.getUniformLocation(program, 'uDifficulty')

  // ======================================================
  // 6. 开启多帧轮盘抽奖
  const startTime = Date.now()
  const dynamicSeed = seedStr

  // 在 JS 里先对这个动态字符串算一次基础哈希，转成数字喂给 GPU
  let seedNumeric = 2166136261
  for (let i = 0; i < dynamicSeed.length; i++) {
    seedNumeric ^= dynamicSeed.charCodeAt(i)
    seedNumeric = Math.imul(seedNumeric, 16777619)
  }
  seedNumeric = seedNumeric >>> 0

  // 将数字种子和难度上传到显卡
  gl.uniform1ui(seedLoc, seedNumeric)
  gl.uniform1i(diffLoc, difficulty)

  // 🎯 驱动 GPU 并行计算（26万个点在这一帧内同时开火）
  gl.drawArrays(gl.TRIANGLES, 0, 6)

  // 从显卡缓冲区读取这幅画的像素数据
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
  console.log(`计算完毕，时间: ${Date.now() - startTime} ms`)

  // 在内存中扫描白点 (255, 255, 255)
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i] === 255 && pixels[i + 1] === 255 && pixels[i + 2] === 255) {
      const pixelIndex = i / 4
      const x = pixelIndex % width
      const y = Math.floor(pixelIndex / width)

      // 成功抓到中奖的坐标和对应的动态种子，直接返回！
      return {
        nonceX: x,
        nonceY: y,
        dynamicSeed: dynamicSeed,
      }
    }
  }
  // 万一这 26 万个点都没中，帧数加一，等下一帧（16ms后）继续撞
  //await new Promise((resolve) => requestAnimationFrame(resolve))
}

export function verifyGpuChallenge(url) {
  const nonceX = 332
  const nonceY = 3
  const dynamicSeed = 'K'
  const FNV_prime = 16777619
  const FNV_offset_basis = 2166136261
  let seedNumeric = 2166136261 >>> 0
  for (let i = 0; i < dynamicSeed.length; i++) {
    seedNumeric ^= dynamicSeed.charCodeAt(i)
    seedNumeric = Math.imul(seedNumeric, 16777619) >>> 0
  }
  console.log(
    `验证挑战，种子: ${dynamicSeed}, 数字种子: ${seedNumeric}, 坐标: (${nonceX}, ${nonceY})`,
  )
  let hash = FNV_offset_basis
  console.log(`初始哈希: ${hash}`)
  hash ^= seedNumeric
  hash = Math.imul(hash, FNV_prime) >>> 0
  hash ^= nonceX
  hash = Math.imul(hash, FNV_prime) >>> 0
  hash ^= nonceY
  hash = Math.imul(hash, FNV_prime) >>> 0
  console.log(`简单计算的哈希: ${hash}`)

  // 注入大算力：原地空转 10,000 次消耗算力（GPU轻轻松松，CPU直接卡死）
  for (let i = 0; i < 10000; i++) {
    hash ^= i
    hash = Math.imul(hash, FNV_prime) >>> 0
  }
  console.log(`最终哈希: ${hash}`)
  // 验证低位是否满足连续的 0
  const mask = (1 << 8) - 1
  console.log(`验证结果: ${(hash & mask) === 0 ? '成功' : '失败'}`)
}

const initialDifficulty = () => {
  if (glt) return glt
  console.log('初始化 WebGL 算力矩阵')
  const width = 512
  const height = 512

  // 1. 创建隐藏的 Canvas 画布
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const gl = canvas.getContext('webgl2')

  if (!gl) {
    throw new Error('WebGL 2.0 not supported. Are you in a real browser?')
  }

  // 2. 编写 GPU 顶点着色器（负责把算力矩阵铺满整个屏幕）
  const vsSource = `#version 300 es
        in vec2 position;
        void main() {
            gl_Position = vec4(position, 0.0, 1.0);
        }
    `

  // 3. 编写 GPU 片元着色器（核心：26万个像素同时跑 FNV-1a）
  const fsSource = `#version 300 es
        // 显式指定高精度，移动端必须全覆盖
        precision highp float;
        precision highp int;
        
        out vec4 fragColor;

        uniform uint uSeedNumeric;
        uniform int uDifficulty;

        const uint FNV_offset_basis = 2166136261u;

        void main() {
            // 【核心修复】先用 floor() 把浮点型像素中心点(0.5, 1.5)转为整数值的浮点数，再强转 uint
            uint nonceX = uint(floor(gl_FragCoord.x));
            uint nonceY = uint(floor(gl_FragCoord.y));

            // 级联混入种子与当前坐标
            uint hash = FNV_offset_basis;
            
            // 移动端优化：部分手机 GPU 的位器对 (hash << 24) 这种大位移会溢出崩溃或结果不准
            // 用标准的 FNV 乘法或乘加交替，手机 GPU 内部有专门的乘加器(MAD)，跑起来反而比复杂的位移更快、更稳定
            hash ^= uSeedNumeric; hash *= 16777619u;
            hash ^= nonceX;       hash *= 16777619u;
            hash ^= nonceY;       hash *= 16777619u;

            // 注入大算力：原地空转 10,000 次消耗算力
            // 手机端硬件对 for 循环的边界极其敏感，严格使用 uint 闭合
            for(uint i = 0u; i < 10000u; i++) {
                hash ^= i;
                hash *= 16777619u;
            }

            // 验证低位是否满足连续的 0 
            uint mask = (1u << uint(uDifficulty)) - 1u;
            
            if ((hash & mask) == 0u) {
                // 成功匹配：将坐标值编码进颜色通道 RGB 中带回前端（防止手机端只能读颜色导致无法区分坐标）
                // 这样前端 readPixels 读出来的 R 就是 nonceX, G 就是 nonceY
                // 如果你们原本的逻辑就是靠挨个像素扫白色点，这里保持 vec4(1.0) 即可
                fragColor = vec4(1.0, 1.0, 1.0, 1.0); 
            } else {
                fragColor = vec4(0.0, 0.0, 0.0, 1.0); 
            }
        }
    `

  // 4. 编译 Shader 并链接程序 (WebGL 标准固定流程)
  const vs = gl.createShader(gl.VERTEX_SHADER)
  gl.shaderSource(vs, vsSource)
  gl.compileShader(vs)
  const fs = gl.createShader(gl.FRAGMENT_SHADER)
  gl.shaderSource(fs, fsSource)
  gl.compileShader(fs)

  const program = gl.createProgram()
  gl.attachShader(program, vs)
  gl.attachShader(program, fs)
  gl.linkProgram(program)
  gl.useProgram(program)

  // 5. 绑定顶点数据（画一个覆盖全屏的矩形）
  const positionBuffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  )
  const posLoc = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(posLoc)
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)
  const gly = {
    gl: gl,
    program: program,
  }
  glt = gly
  return gly
}
