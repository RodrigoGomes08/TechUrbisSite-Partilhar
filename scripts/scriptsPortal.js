(function () {
    const root = document.getElementById("portal-adm");
    if (!root) return;

    // Sidebar items
    const items = root.querySelectorAll(".adm-item");

    // Navbar links
    const navLinks = root.querySelectorAll(".adm-nav-link");
    const navDashboard = document.getElementById("nav-dashboard");
    const navRelatorios = document.getElementById("nav-relatorios");

    // Pages
    const pages = root.querySelectorAll(".adm-page");

    // =========================
    // FUNÇÃO PRINCIPAL
    // =========================
    function ativarAba(tabId) {
        // Limpar estados
        items.forEach(i => i.classList.remove("active"));
        navLinks.forEach(n => n.classList.remove("active"));
        pages.forEach(p => p.classList.remove("active"));

        // Ativar página
        const page = document.getElementById(tabId);
        if (page) page.classList.add("active");

        // Ativar sidebar (se existir)
        const sidebarItem = root.querySelector(`.adm-item[data-tab="${tabId}"]`);
        if (sidebarItem) sidebarItem.classList.add("active");

        // Ativar navbar
        if (tabId === "geral") {
            navDashboard.classList.add("active");
        }

        if (tabId === "alertas") {
            navRelatorios.classList.add("active");
        }
    }

    // =========================
    // EVENTOS SIDEBAR
    // =========================
    items.forEach(item => {
        item.addEventListener("click", () => {
            const target = item.dataset.tab;
            ativarAba(target);
        });
    });

    // =========================
    // EVENTOS NAVBAR
    // =========================
    navDashboard.addEventListener("click", e => {
        e.preventDefault();
        ativarAba("geral");
    });

    navRelatorios.addEventListener("click", e => {
        e.preventDefault();
        ativarAba("alertas");
    });

    // =========================
    // ALERTAS (HARDCODED)
    // =========================
    const alertas = [
        "Contentor C com 90% de capacidade",
        "Poste 2 encontra-se avariado",
        "Parque Norte com 85% de ocupação",
        "Contentor B precisa de esvaziamento",
        "Poste 4 manutenção agendada"
    ];

    const listaAlertas = document.getElementById("lista-alertas");
    if (listaAlertas) {
        listaAlertas.innerHTML = "";

        alertas.forEach(alerta => {
            const li = document.createElement("li");
            li.textContent = alerta;
            listaAlertas.appendChild(li);
        });
    }

    const ultimaAtualizacao = document.getElementById("ultima-atualizacao");
    if (ultimaAtualizacao) {
        const agora = new Date();
        ultimaAtualizacao.textContent =
            `Última atualização: ${agora.toLocaleDateString()} — ${agora.toLocaleTimeString()}`;
    }

    // =========================
    // NOTIFICAÇÕES (SIMULADAS)
    // =========================
    let notificacoes = 0;
        const notifCount = document.getElementById("notifCount");
        const notifList = document.getElementById("notifList");

        function adicionarNotificacao(mensagem) {
            notificacoes++;
            notifCount.textContent = notificacoes;

            if (notificacoes === 1) {
                notifList.innerHTML = "";
            }

            const item = document.createElement("li");
            item.className = "list-group-item";
            item.innerHTML = `
                <div class="d-flex justify-content-between">
                    <span>${mensagem}</span>
                    <small class="text-muted">Agora</small>
                </div>
            `;

            notifList.prepend(item);
        }

        // SIMULA notificações automáticas
        setTimeout(() => {
            adicionarNotificacao("🗑️ Contentor C atingiu 95%");
        }, 3000);

        setTimeout(() => {
            adicionarNotificacao("💡 Poste 2 ficou offline");
        }, 7000);

        setTimeout(() => {
            adicionarNotificacao("🅿️ Parque Norte quase cheio");
        }, 11000);
})();
