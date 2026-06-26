const { name } = require('./package.json');

const repositoryName = process.env.GITHUB_REPOSITORY ? process.env.GITHUB_REPOSITORY.split('/').pop() : '';
const isUserOrOrgPage = repositoryName.endsWith('.github.io');
const githubPagesPublicPath = repositoryName ? (isUserOrOrgPage ? '/' : `/${repositoryName}/`) : './';

module.exports = {
  publicPath: process.env.VUE_APP_PUBLIC_PATH || githubPagesPublicPath,
  devServer: {
    port: 8090,
    headers: {
      'Access-Control-Allow-Origin': '*'
    }
  },
  configureWebpack: {
    output: {
      library: `${name}-[name]`,
      libraryTarget: 'umd',
      chunkLoadingGlobal: `webpackJsonp_${name}`
    }
  }
};
