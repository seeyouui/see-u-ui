## 未发布

- feat(send-code): add SeeSendCode countdown send button with beforeSend and manual start

- fix(number-box): stop long-press at bounds, clamp NaN values, add a11y and MP-WEIXIN tests

- fix(upload): settle H5 file-picker cancel, revoke blobs on clearFiles, clamp progress, add a11y and MP-WEIXIN tests

- feat(number-keyboard): add SeeNumberKeyboard with number/decimal/idcard/custom modes and random layout

- fix(popover): stop MP mask click bubbling, guard click-outside when closed, clamp bounds, add a11y and MP-WEIXIN tests

- feat(auto-complete): add SeeAutoComplete input with local filter, async debounce, highlight and keyboard navigation

- fix(tooltip): cancel pending show timer on longpress release, clamp oversized bounds, add a11y and MP-WEIXIN tests

- fix(popup): cancel enter timer/rAF on close/unmount, guard scroll-lock per instance, and add MP-WEIXIN tests

- feat(slide-verify): add SeeSlideVerify human verification slider component

- feat(input-tag): add SeeInputTag multi-tag input component with delimiter, max, deduplication and suggestions

- perf(area): sync selection without deep watch on option labels (perf P25)

- perf(barrage): append list by ref/length instead of deep watch (perf P24)

- perf(tour): skip remasure on content-only steps edits (perf P23)

- perf(anchor): coalesce H5 scroll active picking via rAF (perf P22)

- perf(tabs): coalesce scrollable nav scrollLeft updates via rAF (perf P21)

- perf(img-cropper): coalesce pinch/pan touchmove updates via rAF (perf P20)

- perf(image-preview): coalesce pinch/pan touchmove updates via rAF (perf P19)

- perf(color-picker): coalesce drag touchmove updates via rAF (perf P18)

- perf(slider): coalesce drag touchmove updates via rAF (perf P17)

- perf(floating-panel): coalesce drag touchmove height updates via rAF (perf P16)
