// On a phone the documentation's list of pages starts folded.
if (matchMedia('(max-width: 760px)').matches) document.querySelector('.side details')?.removeAttribute('open');
