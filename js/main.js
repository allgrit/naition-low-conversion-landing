document.addEventListener('DOMContentLoaded', () => {
    const registrationSection = document.getElementById('registration');
    const form = document.getElementById('registration-form');
    const message = document.getElementById('form-message');
    const registerButtons = document.querySelectorAll('.btn-register');
    const selectedPlan = document.getElementById('selected-plan');
    const nameField = form ? form.querySelector('input[name="name"]') : null;

    const goal = (target) => {
        if (typeof ym === 'function') {
            ym(110938368, 'reachGoal', target);
        }
    };

    registerButtons.forEach((button) => {
        button.addEventListener('click', () => {
            goal('cta_click');

            // Перенос выбранного тарифа в форму, чтобы клик не терял контекст.
            if (selectedPlan && button.dataset.plan) {
                const price = button.dataset.price ? ` — ${button.dataset.price}` : '';
                selectedPlan.textContent = `Вы записываетесь на тариф «${button.dataset.plan}»${price}`;
                selectedPlan.hidden = false;
            }

            if (!registrationSection) {
                return;
            }

            registrationSection.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // Разрываем тупик «клик по CTA → голая форма»: сразу ставим курсор в первое поле.
            if (nameField) {
                window.setTimeout(() => nameField.focus({ preventScroll: true }), 450);
            }
        });
    });

    // «Программа» — сворачиваем длинные модули в аккордеон, чтобы не было стены текста.
    document.querySelectorAll('.program-module').forEach((module) => {
        const heading = module.querySelector('h3');
        if (heading) {
            const hint = document.createElement('span');
            hint.className = 'toggle-hint';
            hint.textContent = 'Развернуть ▾';
            heading.appendChild(hint);
            module.addEventListener('click', () => {
                const open = module.classList.toggle('open');
                hint.textContent = open ? 'Свернуть ▴' : 'Развернуть ▾';
            });
        }
    });

    if (!form) {
        return;
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const submitButton = form.querySelector('button[type="submit"]');
        const formData = new FormData(form);

        if (submitButton instanceof HTMLButtonElement) {
            submitButton.disabled = true;
        }

        if (message) {
            message.textContent = '';
            message.className = 'form-message';
        }

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (!response.ok || !data.ok) {
                throw new Error(data.error || 'Не удалось отправить заявку.');
            }

            goal('form_submit');

            if (message) {
                message.textContent = 'Заявка успешно отправлена. Мы свяжемся с вами в ближайшее время.';
                message.className = 'form-message success';
            }

            form.reset();
        } catch (error) {
            if (message) {
                message.textContent = error instanceof Error ? error.message : 'Не удалось отправить заявку.';
                message.className = 'form-message error';
            }
        } finally {
            if (submitButton instanceof HTMLButtonElement) {
                submitButton.disabled = false;
            }
        }
    });
});
