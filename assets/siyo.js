document.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.filters button').forEach(x=>x.classList.toggle('on',x===b));
  const f=b.dataset.f;
  document.querySelectorAll('.proj').forEach(p=>p.classList.toggle('hide',f!=='all'&&p.dataset.cat!==f));
}));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));
document.querySelectorAll('.menu a').forEach(a=>a.addEventListener('click',()=>document.getElementById('menu').classList.remove('open')));

// Formulaires : ouvre la messagerie avec la demande pré-remplie (site statique, sans serveur)
document.querySelectorAll('form[data-mailto]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const lines = [];
  const chip = f.querySelector('.chips input:checked');
  if (chip) lines.push('Type de travaux : ' + f.querySelector('label[for="' + chip.id + '"]').textContent.trim());
  f.querySelectorAll('label').forEach(l => {
    const field = l.querySelector('input, select, textarea');
    if (!field || !field.value.trim()) return;
    lines.push(l.firstChild.textContent.trim() + ' : ' + field.value.trim());
  });
  const objet = f.querySelector('select');
  const subject = (objet ? objet.value : 'Demande de devis') + ' — site web';
  location.href = 'mailto:siyo@siyo.ci?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  const ok = f.querySelector('.ok'); if (ok) ok.style.display = 'block';
}));
