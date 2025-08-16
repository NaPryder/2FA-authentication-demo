import dotenv from 'dotenv';

dotenv.config({
  path: './.env.sample' // use sample env
})

interface Config {
  port: number
}

const config: Config = {
  port: Number(process.env.PORT) || 8888
}

export default config;