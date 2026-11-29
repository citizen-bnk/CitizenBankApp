(function(){
 'use strict';
 window.CitizenRecipientPicker=function(api,onSaved){
  var dialog=document.createElement('dialog');dialog.className='account-sharing-dialog';dialog.setAttribute('aria-label','Find a Citizen recipient');
  dialog.innerHTML='<header><h2>Find a Citizen recipient</h2><button type="button" class="account-sharing-close" aria-label="Close recipient search">×</button></header><form class="recipient-phone-form"><label>Mobile number<input type="tel" placeholder="e.g. +266 5800 1234" required maxlength="35"/></label><div class="account-sharing-actions"><button type="submit">Find</button><button type="button" data-contacts>Contacts</button></div></form><p role="status" aria-live="polite"></p><div data-recipients></div>';
  var status=dialog.querySelector('[role=status]'),list=dialog.querySelector('[data-recipients]'),busy=false;
  function buttons(disabled){dialog.querySelectorAll('button').forEach(function(b){if(!b.classList.contains('account-sharing-close'))b.disabled=disabled;});}
  async function find(phones){if(busy)return;busy=true;buttons(true);list.textContent='';status.textContent='Finding Citizen accounts…';
   try{var result=await api('/api/beneficiaries/discover',{body:{phones:phones}});if(!dialog.open)return;status.textContent=result.recipients.length?'Check the recipient name, then choose their account.':'No eligible Citizen account found. Check the number or add a beneficiary with their account number.';
    result.recipients.forEach(function(person){var section=document.createElement('section'),heading=document.createElement('h3');heading.textContent=person.name+' · '+person.phone;section.appendChild(heading);
     person.accounts.forEach(function(account){var button=document.createElement('button');button.type='button';button.className='recipient-account-choice';button.textContent=({CURRENT:'Cheque',SAVINGS:'Savings',CRYPTO:'Crypto sandbox'}[account.type]||account.type)+' · •••• '+account.last4+' · '+account.currency;
      button.onclick=async function(){if(busy)return;busy=true;buttons(true);status.textContent='Selecting recipient…';try{var saved=await api('/api/beneficiaries/discover',{body:{token:account.token}});await onSaved(saved.beneficiary);dialog.close();}catch(e){status.textContent=e.message||'Could not select this account. Find the recipient again.';}finally{busy=false;buttons(false);}};section.appendChild(button);});list.appendChild(section);});
   }catch(e){status.textContent=e.message||'Could not find this recipient. Try again.';}finally{busy=false;buttons(false);}
  }
  dialog.querySelector('form').onsubmit=function(e){e.preventDefault();void find([dialog.querySelector('input').value]);};
  dialog.querySelector('[data-contacts]').onclick=async function(){if(!navigator.contacts||!navigator.contacts.select){status.textContent='Contact picking is unavailable. Enter a mobile number instead.';return;}
   try{var contacts=await navigator.contacts.select(['name','tel'],{multiple:true}),phones=contacts.flatMap(function(c){return c.tel||[];});if(phones.length>20){status.textContent='Select up to 20 mobile numbers at a time.';return;}if(phones.length)await find(phones);}catch(e){if(e.name!=='AbortError')status.textContent='Contacts could not open. Enter their mobile number instead.';}
  };
  dialog.querySelector('.account-sharing-close').onclick=function(){dialog.close();};dialog.addEventListener('click',function(e){if(e.target===dialog)dialog.close();});dialog.addEventListener('close',function(){dialog.remove();});document.body.appendChild(dialog);dialog.showModal();
 };
})();
