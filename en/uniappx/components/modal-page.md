---
title: Modal Page
demo: pages/demo/feedback/modal-page
---

# Modal Page

`ms-modal-page` is a modal page that covers the whole screen, with a title bar and a close button, a scrollable body and an optional footer for actions.

## Basic usage

<!-- demo-snippets:start -->
```vue
<template>
  <ms-modal-page v-model:visible="basicVisible" title="会员权益说明" @open="onOpen" @close="onClose">
    <view>
      <text>专属极速通道</text>
      <text>订单提交后优先排产发货，同城最快次日送达，并享全程物流异常主动赔付保障。</text>
    </view>
    <view>
      <text>30 天无忧退换</text>
      <text>签收 30 天内支持免费上门取件退换，核验通过后原路极速退款到账。</text>
    </view>
    <view>
      <text>专属客服直连</text>
      <text>每日 08:00–23:00 人工顾问 30 秒内响应，复杂售后问题全程专人跟进。</text>
    </view>
  </ms-modal-page>
  <ms-modal-page v-model:visible="footerVisible" title="订单确认">
    <template #nav-right>
      <view
        hover-class="demo-mp-nav-action--pressed"
        :hover-start-time="0"
        :hover-stay-time="70"
        @click="onOrderHelp"
      >
        <text>说明</text>
      </view>
    </template>
    <view>
      <text>收货地址</text>
      <text>林知行 · 138****6029</text>
      <text>浙江省杭州市西湖区文一西路 969 号云栖中心 A 座 1208 室</text>
    </view>
    <view>
      <text>商品清单</text>
      <view>
        <view>
          <text>山野手冲单品豆 · 埃塞花魁</text>
          <text>浅中烘焙 · 227g × 1</text>
        </view>
        <text>¥118.00</text>
      </view>
      <view>
        <view>
          <text>双层隔热玻璃分享壶 400ml</text>
          <text>透明款 × 1</text>
        </view>
        <text>¥89.00</text>
      </view>
    </view>
    <view>
      <view>
        <text>商品小计</text>
        <text>¥207.00</text>
      </view>
      <view>
        <text>会员满减优惠</text>
        <text>-¥20.00</text>
      </view>
      <view>
        <text>配送运费</text>
        <text>免运费</text>
      </view>
      <view>
        <text>实付金额</text>
        <text>¥187.00</text>
      </view>
    </view>
    <template #footer>
      <ms-button block theme="primary" @click="confirmOrder">立即支付 ¥187.00</ms-button>
    </template>
  </ms-modal-page>
  <ms-modal-page v-model:visible="noCloseVisible" title="用户服务协议" :show-close="false" close-on-overlay-click>
    <text>一、总则与服务范围</text>
    <text>欢迎使用本服务。您在使用应用内各项功能前，请仔细阅读本协议。本协议约定您与平台之间关于账号注册、内容浏览、订单交易与售后保障的权利与义务。</text>
    <text>二、账号注册与安全保护</text>
    <text>您应提供真实、准确、完整的注册信息，并妥善保管登录凭证与验证码。如发现账号存在异常登录或未经授权的操作，请立即联系官方客服冻结保护。</text>
    <text>三、个人信息与隐私规范</text>
    <text>平台遵循最小必要原则收集与处理信息，仅在获得您的明确同意后调用位置、相册或剪贴板等系统能力，您可随时在系统设置中撤回授权或申请注销账号。</text>
    <text>四、交易规则与退换保障</text>
    <text>商品页面标示的价格与库存以提交订单时系统确认为准。除生鲜定制类特殊商品外，均支持签收后 7 日内无理由退货，退款将在退货签收后 1–3 个工作日原路退回。</text>
    <text>五、知识产权与行为规范</text>
    <text>平台内发布的图文、商标及软件界面均受法律保护，未经书面许可不得用于商业转载或批量抓取。用户发布的内容应遵守法律法规及公序良俗。</text>
    <text>六、协议更新与通知方式</text>
    <text>因业务调整需要修订本协议时，我们将提前 7 日通过站内公告或弹窗提示告知变更要点；若您继续使用服务即视为认可更新后的协议条款。</text>
    <template #footer>
      <ms-button block theme="primary" @click="noCloseVisible = false">我已阅读并同意</ms-button>
    </template>
  </ms-modal-page>
</template>

<script setup lang="ts">
const basicVisible = ref(false)

const footerVisible = ref(false)

const noCloseVisible = ref(false)

function onOpen() : void {
  console.log('onOpen')
}

function onClose() : void {
  console.log('onClose')
}

function onOrderHelp() : void {
  console.log('onOrderHelp')
}

function confirmOrder() : void {
  console.log('confirmOrder')
}
</script>
```
<!-- demo-snippets:end -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| visible | `boolean` | `false` | Whether visible |
| title | `string` | `''` | Title |
| showClose | `boolean` | `true` | Whether to show the close button |
| closeOnOverlayClick | `boolean` | `false` | Whether clicking the overlay closes |
| zIndex | `number` | `1100` | z-index |

## Events

| Event | Arguments | Description |
| --- | --- | --- |
| update:visible | `value: boolean` | Fires when the page opens or closes; used by `v-model:visible` |
| close | — | Fires when the page closes |
| open | — | Fires when the page opens |

## Slots

| Slot | Description |
| --- | --- |
| default | Page content; scrolls when it overflows |
| footer | Footer area for actions |

## Methods

Call these through the component's `ref`. See [Calling component methods](/en/uniappx/#methods).

| Method | Description |
| --- | --- |
| `open()` | Opens the page; requires `v-model:visible` |
| `close()` | Closes the page; requires `v-model:visible` |
