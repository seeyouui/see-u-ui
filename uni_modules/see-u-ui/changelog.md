## 未发布

- fix(circle-progress): show 0 for a NaN or non-numeric percentage, fall back to max 100 when max is infinite, fall back to defaults for an invalid duration, size or strokeWidth, add px to a numeric size, cap a strokeWidth that is at least half the size, use the normal status color for an unknown status, and ignore a non-function format
- fix(barrage): skip null or non-object list entries and add() arguments, treat a non-array list as empty, fall back to defaults for NaN, infinite, zero or negative rows, duration, height and font size, floor fractional rows, use speed 1 for an infinite item speed, push pending list items when autoPlay turns on, keep duplicate ids independent when an item ends, and ignore add() after unmount
- fix(check-in): make the check-in button and day items focusable, give day items button semantics and a label, remove the button from the tab order when checked today or disabled and day items when disabled, check in or click a day with Enter or Space on H5, and skip null or non-object entries in days
- fix(contact-edit): make the save and delete buttons focusable and remove a disabled save button from the tab order, save or delete with Enter or Space on H5, treat a null or non-object modelValue as an empty contact, validate a numeric name or tel without throwing, and accept a tel containing spaces
- fix(address-edit): make the area row and the save and delete buttons focusable and remove a disabled save button from the tab order, open the area picker, save or delete with Enter or Space on H5, label the area row with the selected area, treat a null or non-object modelValue as an empty address, validate numeric name, tel, detail and postal code values without throwing, reject a whitespace-only area, accept a tel containing spaces, and report an invalid postal code when the postal field is shown and filled
- fix(submit-bar): show 0.00 for a negative, NaN, infinite or non-numeric price, fall back to 2 decimals when decimalLength is NaN, infinite or non-numeric and to 0 when it is negative, floor a fractional decimalLength and cap it at 100 so rendering never throws, and fall back to the default label, currency and button text when they are null
- fix(contact-list): give contact items a roving tabindex and remove disabled contacts from the tab order, make the edit and add buttons focusable, select, edit or add with Enter or Space and move focus with Arrow keys, Home or End on H5, ignore selection of a contact whose isDisabled is true, and render safely when list is not an array or contains null entries
- fix(address-list): give address items a roving tabindex and remove disabled items from the tab order, make the edit and add buttons focusable, select, edit or add with Enter or Space and move focus with Arrow keys, Home or End on H5, and render safely when list or disabledList is not an array or contains null entries
- fix(cart-bar): give the select-all checkbox and the checkout and delete buttons a tabindex and remove disabled ones from the tab order, expose aria-disabled on the checkbox, toggle select all, check out or delete with Enter or Space on H5, ignore select-all toggles when disabled, treat a NaN, infinite or negative checkedCount as 0 and floor a fractional checkedCount, show 0.00 for a negative, NaN, infinite or non-numeric totalPrice, and render a null currency as empty
- fix(amount-input): make the field focusable with Tab unless disabled and the clear button focusable, open the keyboard or clear with Enter or Space on H5, emit clear once when tap and click both fire, inherit disabled and readonly from a parent Form, fall back to 2 decimals when decimals is invalid and floor a fractional decimals, ignore a NaN, infinite, non-numeric or negative max or min, and sanitize non-numeric, multi-dot and leading-zero model values
- fix(city-locate): give the locate button, hot, history and list city chips and index letters button semantics and a tabindex, activate them with Enter or Space on H5, render safely when hotCities or cities is not an array or contains null or incomplete entries, skip invalid cached history entries and accept history stored as an array, fall back to 10 for an invalid or negative maxHistory and floor a fractional maxHistory, ignore locate results and permission dialog callbacks after unmount, and ignore repeated locate taps while locating
- fix(coupon): give the action button button semantics, aria-disabled and a tabindex, remove it from the tab order when disabled, received, used or expired, activate it with Enter or Space on H5, respond to click as well as tap and emit each click once, ignore card clicks when the coupon is used or expired, hide NaN or infinite amounts and null text fields, and fall back to available and primary for an unknown status or type
- fix(code): make the container focusable with Tab unless disabled and expose aria-disabled and aria-readonly, move the hidden input out of the tab order, delete the last character with Backspace and clear with Escape or Delete on H5, fall back to length 4 when length is invalid and floor a fractional length, show a numeric modelValue, treat null or NaN as empty and truncate a value longer than length, fall back to gap 10 when gap is invalid or negative, and fall back to the default size and box type for unknown values
- fix(textarea): give the clear button button semantics, an aria-label and a tabindex, clear with Enter or Space on H5, keep the clear button from blurring the textarea when pressed, treat null or NaN modelValue as empty and show a numeric modelValue, treat NaN, infinite, null or non-positive maxlength as unlimited and floor a fractional maxlength, and fall back to 3 rows when rows is invalid
- fix(password-input): make the container focusable with Tab unless disabled, delete the last digit with Backspace and clear with Escape or Delete on H5, inherit disabled and readonly from a parent Form, fall back to length 6 when length is invalid and floor a fractional length, show a numeric modelValue and truncate a value longer than length, and fall back to gap 16 when gap is invalid or negative
- fix(sku): make the close button and enabled spec options focusable, remove disabled spec options and unavailable action buttons from the tab order, support Enter and Space on H5, render safely when skuTree, skuList or goods is invalid or contains null entries, treat a non-array modelValue as no selection, normalize an invalid or fractional startSaleNum, and clamp an invalid, fractional or out-of-range num
- fix(input): make the clear and password toggle buttons focusable with button semantics, support Enter and Space on H5, keep the clear button from disappearing when it is pressed, treat NaN, infinite or non-positive maxlength as unlimited and floor a fractional maxlength, apply maxlength to number input and when a formatter is used, treat a NaN modelValue as empty, and render the raw value when formatter returns null or throws
- fix(count-down): show 00:00:00 instead of NaN when time, endTime or a reset value is NaN, infinite or not a number, keep counting after the time, endTime or serverTime prop changes while running, treat NaN passed to reset as 0, and match format tokens as whole runs so unknown runs such as sss stay literal and SS shows centiseconds
- fix(area): make the cancel and confirm buttons and options focusable, give each column a roving tabindex, support Enter, Space, Arrow keys, Home, End and Escape on H5, render safely when options is not an array, an option is null or children is not an array, fall back to options when areaList is not an object, treat a non-array modelValue as no selection, and normalize an invalid, out-of-range or fractional columnsNum
- fix(check-list): make options focusable with a roving tabindex, support Enter, Space, Arrow keys, Home and End on H5, add isDisabled and isReadonly props and inherit disabled and readonly from a parent Form, render no options when options is not an array, skip null or non-object options, show only the first value when single mode receives an array, and floor a fractional max
- fix(filter): make the close button, enabled options, reset and confirm focusable, remove disabled options from the tab order, support Enter and Space activation and Escape close on H5, render safely when groups is not an array, a group is null, options is not an array or an option is null, and normalize a single-select value passed as an array or a multiple-select value passed as a scalar
- fix(sort-button): make the sort button focusable, remove it from the tab order when disabled, cycle the order with Enter or Space on H5, and treat a modelValue other than empty, asc or desc as unsorted
- fix(time-select): make the trigger, clear button, cancel button and options focusable, give options a roving tabindex, support Enter, Space, Arrow keys, Home, End and Escape on H5, add an isReadonly prop, inherit disabled and readonly from a parent Form, fall back to a 30 minute step when step is invalid or smaller than 1, swap start and end when start is later, and fall back to the default start or end when it is invalid

- fix(grid): give clickable grid items button semantics and a tabindex, activate a clickable item with Enter or Space on H5, fall back to 4 columns when columns is NaN, infinite, zero, negative or not a number, and floor a fractional columns value
- fix(datetime-picker): give the trigger and toolbar buttons button semantics, aria-expanded and a tabindex, remove a disabled or readonly trigger from the tab order, support Enter, Space and Escape on H5, swap minDate and maxDate when reversed, fall back to the default boundary for an invalid minDate or maxDate, show the clamped value when modelValue is out of range, clamp a day that overflows its month, fall back to today for an invalid Date modelValue, parse HH:mm strings in time mode, and keep month and day for MM-DD strings in month-day mode
- fix(share-sheet): make enabled options and the cancel button focusable, remove disabled options from the tab order, support Enter and Space activation on H5, render no options when options is not an array, hide null or non-object entries and null rows while keeping later indexes, fall back to 4 columns for an invalid columnNum, and ignore native share results after unmount
- fix(calendar): add grid and gridcell semantics with aria-selected and aria-disabled, give date cells a roving tabindex, support Enter, Space and Arrow keys on H5, make the confirm button keyboard activatable, fall back to the default month count for an invalid monthsCount, normalize an out-of-range firstDayOfWeek, swap minDate and maxDate when reversed, keep the default day when formatter returns null, and order a reversed range modelValue
- fix(action-sheet): add button semantics and aria-disabled to action items and the cancel button, remove disabled and loading items from the tab order, support Enter and Space activation on H5, render no items when actions is not an array, and hide null or non-object entries while keeping later indexes
- fix(cascader): add button, tab and option semantics with aria-selected and aria-disabled, support Enter, Space, Arrow, Home, End and Escape on H5 with listener cleanup, render an empty panel when options is not an array, hide null option entries, treat a scalar modelValue as a single level path, and treat a non-array lazyLoad result as an empty list
- fix(tree-select): give the right panel listbox semantics and options a roving tabindex, support Arrow, Home, End, Enter and Space on H5, tolerate non-array items or children and null entries, fall back to the first navigation for a NaN mainActiveIndex, match numeric and numeric-string ids, and show only the first value when single mode receives an array
- fix(check-button): make enabled buttons focusable and activatable with Enter or Space on H5, remove disabled buttons from the tab order, render an empty group when options is not an array, hide null option entries, keep a scalar modelValue as one selected value in multiple mode, and show only the first value when single mode receives an array
- fix(subsection): add tablist / tab semantics, aria-selected, aria-disabled and a roving tabindex, support Arrow, Home, End, Enter and Space keyboard navigation on H5, render an empty list when options is not an array, hide null option entries, and size the pill slider by the visible options
- fix(steps): make clickable steps focusable and activatable with Enter or Space on H5, remove unreachable future steps from the tab order, render an empty list when steps is not an array, tolerate null step entries, and treat a NaN or fractional current step safely
- fix(pagination): make prev, next, page and size buttons focusable and activatable with Enter or Space on H5, ignore page clicks while disabled and re-clicks of the current page, clamp an out-of-range current page, and fall back to safe values for invalid total, pageSize, maxPages and size options
- fix(sidebar): add a roving tabindex and Arrow, Home, End, Enter and Space keyboard navigation on H5, prefer a matching item name over an index so only one item is selected, and tolerate non-array items and null entries
- fix(tabbar): add a roving tabindex and Arrow, Home, End, Enter and Space keyboard navigation on H5, make switchTab ignore disabled tabs and the current tab and treat the center button like a tap, and render an empty bar when tabs is not an array
- feat(warranty-card): add SeeWarrantyCard warranty card with product, warranty no and copy, start and end dates, remaining days, progress, coverage, status and action button

- fix(radio): make radios focusable with a roving tabindex inside a group, select and move between radios with Enter, Space and arrow keys on H5 while skipping disabled items, propagate readonly from a parent form, expose aria-readonly, and stop re-emitting the group value when the selected radio is chosen again from the keyboard
- feat(train-card): add SeeTrainCard train ticket card with train no, type, date, times, stations, duration, day offset, gate, carriage, seat, class, passenger, price, status and action button

- fix(checkbox): make checkboxes focusable and toggle them with Enter or Space on H5, expose aria-readonly, tolerate a non-array group value, let checkAll and uncheckAll respect max and min, count only registered items for all-checked and indeterminate state, and re-register a child whose label changes
- feat(hotel-card): add SeeHotelCard hotel card with image, name, rating, room, address, stay dates, nights, rooms, guests, price, status and action button

- fix(collapse): add button semantics, aria-expanded, aria-disabled, tabindex and Enter or Space activation on H5 to item headers, keep a single expanded item in accordion mode, skip disabled items in expandAll, drop the name of a dynamically removed expanded item, and accept a non-array model value
- fix(switch): make the switch focusable and toggle it with Enter or Space on H5, remove it from the tab order when disabled or readonly, and mark form-level readonly as aria-disabled
- feat(flight-card): add SeeFlightCard flight card with airline, flight no, route, times, stops, day offset, cabin, gate, seat, status and action button

- feat(points-card): add SeePointsCard points card with balance, level, expiring points, upgrade progress, status, detail and redeem buttons

- fix(waterfall): skip observer creation scheduled before unmount or superseded by a newer setup, ignore callbacks from replaced observers, tolerate observer creation failure, and normalize invalid column counts and non-array lists
- feat(receipt-card): add SeeReceiptCard receipt card with merchant, receipt no, time, items, amount, status and action button

- fix(lazyload): skip observer creation scheduled before unmount or superseded by a newer setup, ignore callbacks from replaced observers, and render content when the intersection observer cannot be created
- feat(parking-card): add SeeParkingCard parking card with plate, lot, entry time, duration, fee, status and action button

- fix(dropdown): keep expose open idempotent and skip disabled items, raise the menu bar above the overlay, close the panel when the open item is removed or disabled, close on Escape on H5, and add button semantics and keyboard activation for menu items
- feat(task-card): add SeeTaskCard task card with reward, progress, todo/doing/claimable/claimed status and action button

- fix(rate): make the slider focusable and support arrow, Home and End keys on H5, and hide decorative half hit areas from assistive tech
- feat(installment): add SeeInstallment installment selector with plans, monthly amount, fee, v-model selection and confirm button

- fix(scratch-card): end scratching on touchcancel, ignore touch events without points, use canvas-relative touch coordinates on mini programs, emit onComplete only once when autoReveal is false, reset pressing state when disabled, and skip async init after unmount
- feat(invite-card): add SeeInviteCard invite card with invite code, copy, invited count, rewards, target progress, status and invite button

- fix(backtop): add button role, label and keyboard activation, re-evaluate visibility when visibilityHeight changes, and ignore page scroll after unmount
- fix(anchor): follow scrollTop and page scroll on mini programs by measuring anchor targets, ignore stale or post-unmount measure callbacks, and add keyboard activation for anchor items
- feat(queue-card): add SeeQueueCard queue card with number, ahead count, wait minutes, status, cancel and refresh buttons

- fix(signature): bind touch and mouse drawing events, ignore empty touch points, end strokes on touchcancel, resolve CSS variable pen and background colors for canvas, and find the real canvas inside the uni-app H5 wrapper
- feat(booking-card): add SeeBookingCard booking card with time, location, status, cancel and detail buttons

- fix(affix): cancel pending scroll frame on unmount, ignore stale measure callbacks, re-measure the latest scroll during a pending measure, re-measure when offsets or container change, and emit onChange when disabled while fixed
- feat(group-buy): add SeeGroupBuy group buy card with price, member avatars, remaining count and join button

- feat(flash-sale): add SeeFlashSale flash sale card with price, sold progress, status and buy button

- feat(red-packet): add SeeRedPacket red packet card with open button, claimed amount and status

- fix(fab): reset moved flag after the trailing post-drag tap, cancel drag rAF on unmount/disable, and add keyboard activation
- feat(ticket-card): add SeeTicketCard ticket card with status, grouped code, copy and use button

- fix(sticky): cancel pending scroll frame on unmount, ignore stale measure callbacks, re-measure the latest scroll during a pending measure, and re-measure when offsetTop or container changes
- feat(wallet): add SeeWallet wallet card with balance, frozen amount, points, hide toggle and actions

- fix(color-picker): remove window mouse listeners on unmount/disable, cancel pending move frames, ignore empty touches, keep hue for black/gray values, and add keyboard support for panel, hue, alpha and swatches
- feat(check-in): add SeeCheckIn daily check-in card with streak, day rewards and checked state
- fix(tabs): keep tab order when pane props change, skip disabled tabs after removal, and add tablist keyboard navigation

- feat(gift-card): add SeeGiftCard gift card with masked number, balance, status and themes
- fix(slider): finish quick taps after async track measure, ignore failed measures, stop drags when disabled, and add thumb keyboard support

- feat(store-card): add SeeStoreCard store card with status, distance, call and navigate
- fix(swipe-action): settle offset after short swipes and touchcancel, drag relative to open offset, and add action keyboard activation

- fix(drag): cancel drag rAF on unmount/disable, reset moved flag after trailing tap, and add keyboard activation

- fix(floating-bubble): cancel drag rAF on unmount/disable, reset moved flag after trailing tap, and add keyboard activation
- feat(member-card): add SeeMemberCard membership card with points, growth progress and themes

- fix(floating-panel): cancel pending drag rAF on unmount/snapTo, ignore empty touch events, and add keyboard stepping on the slider header

- fix(pull-refresh): guard finish/raf after unmount, cancel pending drag when entering loading, and make touching reactive for track transition

- fix(search): guard doFocus nextTick timer on unmount/re-entry, respect disabled on input/cancel/focus, and add H5 input fallback and a11y roles

- fix(tour): guard stale refresh/scroll callbacks, clear scroll timers on close/unmount, and allow upward pageScrollTo
- feat(address-card): add SeeAddressCard shipping address card with tags, edit and empty state

- feat(pickup-code): add SeePickupCode pickup code card with copy and status

- fix(agreement): allow keyboard toggle on the checkbox and ignore shake after unmount

- fix(auto-complete): cancel pending blur close on expose open and ignore async results after unmount
- feat(pay-method): add SeePayMethod payment method selector with icon, desc and tag

- fix(no-network): ignore network callbacks after unmount and clean up in onBeforeUnmount
- feat(delivery): add SeeDelivery delivery method selector with fee and disabled options

- fix(marquee): guard measure/play after unmount and clear delay timers
- feat(cart-bar): add SeeCartBar cart bottom bar with select all, total and edit mode

- fix(picker): cancel peer open/close timers to prevent popup bounce

- fix(select): cancel open anim timer on close/unmount to prevent dropdown bounce
- feat(refund): add SeeRefund refund progress card with amount, reason and steps
- feat(review): add SeeReview product review card with stars, images, reply and like

- fix(notice-bar): prevent stacked vertical intervals and clear timers on unmount

- fix(index-list): clear nav throttle and bubble timers on unmount
- feat(order-card): add SeeOrderCard order list card with status, items and actions

- fix(img-cropper): cancel enter timer on close/unmount and clear move raf

- feat(agreement): add SeeAgreement consent checkbox row with clickable agreement links
- feat(license-plate): add SeeLicensePlate plate input with new-energy 8-char mode

- fix(virtual-list): clear scroll edge debounce timers on unmount

- fix(count-to): sync live duration via syncOptions and ignore raf ticks after unmount
- feat(logistics): add SeeLogistics order tracking status card with copy tracking number
- fix(rolling-text): clear start/finish timers on unmount and cancel prior run on restart

- feat(invoice): add SeeInvoice order invoice card with personal/company title and tax number check

- fix(transition): clear animation timer in onBeforeUnmount and ignore finishes after unmount
- feat(pay-button): add SeePayButton bottom pay bar with amount and loading/disabled

- fix(image-preview): cancel enter/tap timers on close/unmount and guard close timer

- feat(bank-card): add SeeBankCard display card with mask, card type and selected state

- fix(overlay): clear close timer on unmount and cancel pending close when reopened
- feat(amount-input): add SeeAmountInput with decimal NumberKeyboard, currency and min/max
- fix(keyboard): allow open/close to interrupt animation and split long-press delete timers

- fix(curtain): cancel enter timer on close/unmount and add MP-WEIXIN tests

- fix(notify): cancel enter raf on close/unmount and align toast timer guards with a11y

- feat(password-strength): add SeePasswordStrength meter with weak/medium/strong/very-strong levels

- feat(check-button): add SeeCheckButton single/multiple option chip group

- fix(button): null-safe MP touch points for ripple, skip ripple when disabled/loading, guard unmount

- feat(send-code): add SeeSendCode countdown send button with beforeSend and manual start

- fix(number-box): stop long-press at bounds, clamp NaN values, add a11y and MP-WEIXIN tests

- fix(upload): settle H5 file-picker cancel, revoke blobs on clearFiles, clamp progress, add a11y and MP-WEIXIN tests

- feat(number-keyboard): add SeeNumberKeyboard with number/decimal/idcard/custom modes and random layout

- fix(popover): stop MP mask click bubbling, guard click-outside when closed, clamp bounds, add a11y and MP-WEIXIN tests

- feat(auto-complete): add SeeAutoComplete input with local filter, async debounce, highlight and keyboard navigation

- fix(tooltip): cancel pending show timer on longpress release, clamp oversized bounds, add a11y and MP-WEIXIN tests

- fix(popup): cancel enter timer/rAF on close/unmount, guard scroll-lock per instance, and add MP-WEIXIN tests

- feat(slide-verify): add SeeSlideVerify human verification slider component

- feat(bill-card): add SeeBillCard bill card with title, bill no and copy, period, amount, due date, overdue days, status and action button

- feat(contract-card): add SeeContractCard contract card with name, contract no and copy, party, term, amount, sign progress, status and action button

- feat(insurance-card): add SeeInsuranceCard insurance policy card with policy name, policy no and copy, insured, coverage period, coverage, premium, days left, status and action button

- feat(approval-card): add SeeApprovalCard approval card with title, approval no and copy, applicant, apply time, amount, reason, status, approve and reject buttons and detail button

- feat(expense-card): add SeeExpenseCard expense card with title, expense no and copy, applicant, category, date, amount, item count, note, status, submit and edit buttons and detail button

- feat(leave-card): add SeeLeaveCard leave card with title, leave no and copy, applicant, start and end time, duration, reason, status, withdraw, approve and reject buttons and detail button

- feat(meeting-card): add SeeMeetingCard meeting card with title, meeting no and copy, organizer, start and end time, duration, location or online label, attendee count, status, cancel and join or check-in buttons and detail button

- feat(attendance-card): add SeeAttendanceCard attendance card with date or shift title, location or Wi-Fi label, clock-in and clock-out times, work duration, note, status, clock-in, clock-out, supplement and appeal buttons and detail button

- feat(trip-card): add SeeTripCard trip card with title, trip no and copy, applicant, departure and destination cities, start and end date, duration, transport, budget, reason, status, withdraw, approve and reject buttons and detail button

- feat(visitor-card): add SeeVisitorCard visitor card with visitor name, company, phone, visit no and copy, host, visit time, location, purpose, status, cancel, approve, reject, show pass and check-in buttons and detail button

- feat(work-order-card): add SeeWorkOrderCard work order card with title, order no and copy, priority, category, reporter, assignee, created and due time, description, status, accept, start, resolve and complete buttons and detail and reopen buttons

- feat(asset-card): add SeeAssetCard asset card with name, asset code and copy, category, model, custodian, department, location, purchase date, value, status, claim, borrow, return and repair buttons and detail button

- feat(vehicle-card): add SeeVehicleCard vehicle card with brand/model, plate number and copy, driver, mileage, fuel/battery level, inspection and insurance expiry, status, reserve, report, return and cancel buttons and detail button

- feat(parcel-card): add SeeParcelCard parcel card with courier, tracking number and copy, pickup code, location, recipient, arrival and overdue time, status, track, show code and pickup buttons and detail button

- feat(shift-card): add SeeShiftCard shift card with title, shift code and copy, date and weekday, start/end time and duration, location/post, assignee, handoff note, status, swap, request change, check-in and handoff buttons and detail button

- feat(overtime-card): add SeeOvertimeCard overtime card with title, overtime number and copy, applicant, start/end time and hours, compensation type, reason, status, withdraw, approve and reject buttons and detail button

- feat(device-card): add SeeDeviceCard device card with name, device ID and copy, location, model and firmware, battery and signal levels, last active time, status, toggle, control, reconnect and diagnose buttons and detail button

- feat(course-card): add SeeCourseCard course card with title, course code and copy, instructor, category, schedule, completed and total lessons, progress bar, status, start, continue, review, certificate, renew and detail buttons

- feat(charging-card): add SeeChargingCard charging card with station name, charger code and copy, connector type, power, battery SOC bar, energy, duration, fee, status, reserve, start, stop, pay, detail, report and cancel buttons

- feat(clinic-card): add SeeClinicCard clinic card with hospital and department, doctor and title, queue number and copy, patient, appointment time, room, fee, status, cancel, check-in, view queue, detail, report and rebook buttons

- feat(prescription-card): add SeePrescriptionCard prescription card with title, prescription number and copy, patient, doctor, department, issue and expiry dates, medication summary, item count, amount, status, dispense, reorder and detail buttons

- feat(exam-card): add SeeExamCard exam card with title, exam code and copy, subject, start and end time, duration, question count, score, pass score, status, enter, remind, report, retake and detail buttons

- feat(gym-card): add SeeGymCard gym card with venue, card code and copy, plan, coach, time or validity period, remaining sessions or days, location, status, book, cancel, check-in, renew, unfreeze, review and detail buttons

- feat(rent-card): add SeeRentCard rent card with title, contract number and copy, landlord, monthly rent and currency, lease period, next due date, address, status, pay, renew and detail buttons
