// Validación básica de formularios del frontend
function applyValidation(form) {
  form.addEventListener('submit', (e) => {
    if (!form.checkValidity()) {
      e.preventDefault();
      e.stopPropagation();
    }
    form.classList.add('was-validated');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const formLogin = document.getElementById('formLogin');
  const formRegister = document.getElementById('formRegister');

  if (formLogin) {
    applyValidation(formLogin);
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!formLogin.checkValidity()) return;

      const correo = document.getElementById('loginCorreo').value;
      const password = document.getElementById('loginPassword').value;
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ correo, password })
        });
        if (!res.ok) {
          const data = await res.json();
          alert(data.error || 'Error de login');
          return;
        }
        const data = await res.json();
        if (data.user.rol === 'admin') location.href = '/admin.html';
        else location.href = '/dashboard.html';
      } catch (err) {
        alert('No se pudo iniciar sesión');
      }
    });
  }

  if (formRegister) {
    applyValidation(formRegister);
    formRegister.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!formRegister.checkValidity()) return;

      const nombre = document.getElementById('regNombre').value.trim();
      const correo = document.getElementById('regCorreo').value.trim();
      const password = document.getElementById('regPassword').value;
      const rol = document.getElementById('regRol').value;

      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre, correo, password, rol })
        });
        const data = await res.json();
        if (!res.ok) {
          const msg = data.error || (data.errors && data.errors[0]?.msg) || 'Error de registro';
          alert(msg);
          return;
        }
        alert('Registro exitoso, ahora inicia sesión');
        document.getElementById('login-tab').click();
      } catch (err) {
        alert('No se pudo registrar');
      }
    });
  }
});
