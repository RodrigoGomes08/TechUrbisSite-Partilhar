(function () {
    'use strict';

    // ═══════════════════════════════════════════════════════
    //  NAVEGAÇÃO
    // ═══════════════════════════════════════════════════════
    const sidebarLinks = document.querySelectorAll('.sidebar-admin .nav-link');
    const pages        = document.querySelectorAll('.adm-page');
    const navDashboard = document.getElementById('nav-dashboard');
    const navRelatorios= document.getElementById('nav-relatorios');

    function ativarAba(tabId) {
        sidebarLinks.forEach(l => l.classList.remove('active'));
        pages.forEach(p => p.classList.remove('active'));
        const page = document.getElementById(tabId);
        if (page) page.classList.add('active');
        const sl = document.querySelector(`.sidebar-admin .nav-link[data-tab="${tabId}"]`);
        if (sl) sl.classList.add('active');
        document.querySelectorAll('.navbar-admin .nav-link').forEach(l => l.classList.remove('active'));
        if (tabId === 'geral') navDashboard?.classList.add('active');
        else if (tabId === 'alertas') navRelatorios?.classList.add('active');
    }

    sidebarLinks.forEach(link => {
        link.addEventListener('click', e => { e.preventDefault(); ativarAba(link.dataset.tab); });
    });
    navDashboard?.addEventListener('click', e => { e.preventDefault(); ativarAba('geral'); });
    navRelatorios?.addEventListener('click', e => { e.preventDefault(); ativarAba('alertas'); });

    // ═══════════════════════════════════════════════════════
    //  HORA / RELÓGIO
    // ═══════════════════════════════════════════════════════
    const updateTime = document.getElementById('update-time');
    function atualizarRelogio() {
        const agora = new Date();
        const str = agora.toLocaleDateString('pt-PT') + ' — ' + agora.toLocaleTimeString('pt-PT');
        if (updateTime) updateTime.textContent = str;
    }
    atualizarRelogio();
    setInterval(atualizarRelogio, 1000);

    // ═══════════════════════════════════════════════════════
    //  ALERTAS
    // ═══════════════════════════════════════════════════════
    const alertas = [
        '🗑️ Contentor C com 90% de capacidade',
        '💡 Poste 2 encontra-se avariado',
        '🅿️ Parque Norte com 85% de ocupação',
        '🗑️ Contentor B precisa de esvaziamento',
        '⚡ Poste 4 manutenção agendada',
    ];
    const listaAlertas = document.getElementById('lista-alertas');
    if (listaAlertas) {
        alertas.forEach(a => {
            const li = document.createElement('li');
            li.className = 'list-group-item';
            li.textContent = a;
            listaAlertas.appendChild(li);
        });
    }
    const ultimaAtualizacao = document.getElementById('ultima-atualizacao');
    if (ultimaAtualizacao) {
        const agora = new Date();
        ultimaAtualizacao.textContent = `Última atualização: ${agora.toLocaleDateString('pt-PT')} — ${agora.toLocaleTimeString('pt-PT')}`;
    }

    // ═══════════════════════════════════════════════════════
    //  NOTIFICAÇÕES
    // ═══════════════════════════════════════════════════════
    let notificacoes = 0;
    const notifCount = document.getElementById('notifCount');
    const notifList  = document.getElementById('notifList');

    function adicionarNotificacao(mensagem) {
        notificacoes++;
        if (notifCount) notifCount.textContent = notificacoes;
        if (notificacoes === 1 && notifList) notifList.innerHTML = '';
        if (notifList) {
            const item = document.createElement('li');
            item.className = 'dropdown-item';
            item.innerHTML = `<div class="d-flex justify-content-between align-items-center">
                <span>${mensagem}</span><small class="text-muted">Agora</small></div>`;
            notifList.prepend(item);
        }
    }
    setTimeout(() => adicionarNotificacao('🗑️ Contentor C atingiu 95%'), 3000);
    setTimeout(() => adicionarNotificacao('💡 Poste 2 ficou offline'), 7000);
    setTimeout(() => adicionarNotificacao('🅿️ Parque Norte quase cheio'), 11000);


    // ═══════════════════════════════════════════════════════
    //  ██╗   ██╗████████╗██╗██╗     ██╗███████╗
    //  ██║   ██║╚══██╔══╝██║██║     ██║╚════██║
    //  ██║   ██║   ██║   ██║██║     ██║    ██╔╝
    //  ██║   ██║   ██║   ██║██║     ██║   ██╔╝
    //  ╚██████╔╝   ██║   ██║███████╗██║   ██║
    // ═══════════════════════════════════════════════════════
    let utilizadores = [
        { nome: 'João Nicolau', cargo: 'Administrador', email: 'joao@gmail.com', password: 'admin123', morada: 'Rua das Flores, Porto', estado: 'ativo' },
        { nome: 'Ana Costa',    cargo: 'Utilizador',    email: 'ana@gmail.com',  password: 'user456',  morada: 'Av. Central, Braga',   estado: 'ativo' },
        { nome: 'Pedro Santos', cargo: 'Utilizador',    email: 'pedro@gmail.com',password: 'pass789',  morada: 'Rua do Sol, Lisboa',   estado: 'inativo' },
    ];

    const USER_PER_PAGE = 5;
    let userPage   = 1;
    let userSearch = '';
    let userRole   = '';
    let userToRemove = null;

    const userTableBody   = document.getElementById('userTableBody');
    const userEmptyState  = document.getElementById('userEmptyState');
    const userCountBadge  = document.getElementById('userCountBadge');
    const userPagination  = document.getElementById('userPagination');
    const modalUserEl     = document.getElementById('modalUtilizador');
    const modalUserInst   = new bootstrap.Modal(modalUserEl);

    function getInitials(nome) {
        return nome.split(' ').slice(0,2).map(n => n[0]).join('').toUpperCase();
    }
    function getUserAvatarColor(cargo) {
        return cargo === 'Administrador' ? 'admin' : 'user';
    }
    function filtrarUtilizadores() {
        return utilizadores.filter(u => {
            const matchSearch = !userSearch ||
                u.nome.toLowerCase().includes(userSearch) ||
                u.email.toLowerCase().includes(userSearch) ||
                u.morada.toLowerCase().includes(userSearch);
            const matchRole = !userRole || u.cargo === userRole;
            return matchSearch && matchRole;
        });
    }
    function renderUtilizadores() {
        const filtered = filtrarUtilizadores();
        const total    = filtered.length;
        const pages    = Math.ceil(total / USER_PER_PAGE) || 1;
        userPage       = Math.min(userPage, pages);
        const slice    = filtered.slice((userPage - 1) * USER_PER_PAGE, userPage * USER_PER_PAGE);

        userCountBadge.textContent = `${total} utilizador${total !== 1 ? 'es' : ''}`;

        if (slice.length === 0) {
            userTableBody.innerHTML = '';
            userEmptyState.style.display = 'block';
        } else {
            userEmptyState.style.display = 'none';
            userTableBody.innerHTML = slice.map((u, i) => {
                const realIdx = utilizadores.indexOf(u);
                const cls     = getUserAvatarColor(u.cargo);
                const initials= getInitials(u.nome);
                const estadoCls = u.estado === 'ativo' ? 'bg-success' : 'bg-secondary';
                const estadoTxt = u.estado === 'ativo' ? 'Ativo' : 'Inativo';
                return `<tr>
                    <td style="padding-left:1.5rem;">
                        <div class="user-name-cell">
                            <div class="user-avatar ${cls}">${initials}</div>
                            <div>
                                <div style="font-weight:700;font-size:.9rem;">${u.nome}</div>
                                <div style="font-size:.75rem;color:#7b8190;">${u.morada}</div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <span class="role-badge ${cls}">
                            <i class="bi ${cls === 'admin' ? 'bi-shield-check' : 'bi-person'}"></i>
                            ${u.cargo}
                        </span>
                    </td>
                    <td style="font-size:.88rem;">${u.email}</td>
                    <td style="font-size:.85rem;color:#7b8190;">${u.morada}</td>
                    <td>
                        <span class="badge ${estadoCls}" style="font-size:.72rem;">${estadoTxt}</span>
                    </td>
                    <td style="padding-right:1.5rem;">
                        <div class="tbl-actions">
                            <button class="btn btn-outline-primary btn-user-edit" data-index="${realIdx}" title="Editar">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-outline-danger btn-user-remove" data-index="${realIdx}" data-nome="${u.nome}" title="Remover">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>`;
            }).join('');

            document.querySelectorAll('.btn-user-edit').forEach(btn => {
                btn.addEventListener('click', () => abrirModalEditarUser(parseInt(btn.dataset.index)));
            });
            document.querySelectorAll('.btn-user-remove').forEach(btn => {
                btn.addEventListener('click', () => {
                    userToRemove = parseInt(btn.dataset.index);
                    document.getElementById('confirmRemoveUserName').textContent = `"${btn.dataset.nome}" será permanentemente removido.`;
                    new bootstrap.Modal(document.getElementById('modalConfirmRemoveUser')).show();
                });
            });
        }

        // Pagination
        if (pages <= 1) {
            userPagination.innerHTML = '';
        } else {
            let html = `<li class="page-item ${userPage===1?'disabled':''}">
                <a class="page-link" href="#" data-p="${userPage-1}">Anterior</a></li>`;
            for (let p = 1; p <= pages; p++) {
                html += `<li class="page-item ${p===userPage?'active':''}">
                    <a class="page-link" href="#" data-p="${p}">${p}</a></li>`;
            }
            html += `<li class="page-item ${userPage===pages?'disabled':''}">
                <a class="page-link" href="#" data-p="${userPage+1}">Próximo</a></li>`;
            userPagination.innerHTML = html;
            userPagination.querySelectorAll('[data-p]').forEach(a => {
                a.addEventListener('click', e => {
                    e.preventDefault();
                    const p = parseInt(a.dataset.p);
                    if (p >= 1 && p <= pages) { userPage = p; renderUtilizadores(); }
                });
            });
        }
    }

    // Novo utilizador
    document.getElementById('btnNovoUtilizador')?.addEventListener('click', () => {
        document.getElementById('modalUtilizadorLabel').textContent = 'Novo Utilizador';
        document.getElementById('userEditIndex').value  = '';
        document.getElementById('inputUserNome').value  = '';
        document.getElementById('inputUserCargo').value = 'Utilizador';
        document.getElementById('inputUserEmail').value = '';
        document.getElementById('inputUserPassword').value = '';
        document.getElementById('inputUserMorada').value   = '';
        document.getElementById('inputUserEstado').value   = 'ativo';
        document.getElementById('modalUserAvatar').textContent = 'U';
        document.getElementById('modalUserAvatar').style.background = '#e6f9ef';
        document.getElementById('modalUserAvatar').style.color = '#27ae60';
        modalUserInst.show();
    });

    // Avatar preview ao escrever
    document.getElementById('inputUserNome')?.addEventListener('input', function() {
        const av = document.getElementById('modalUserAvatar');
        av.textContent = this.value ? getInitials(this.value) : 'U';
    });
    document.getElementById('inputUserCargo')?.addEventListener('change', function() {
        const av = document.getElementById('modalUserAvatar');
        if (this.value === 'Administrador') {
            av.style.background = '#e8edff'; av.style.color = '#435ebe';
        } else {
            av.style.background = '#e6f9ef'; av.style.color = '#27ae60';
        }
    });

    // Toggle password
    document.getElementById('togglePassword')?.addEventListener('click', function() {
        const inp = document.getElementById('inputUserPassword');
        const icon = this.querySelector('i');
        if (inp.type === 'password') {
            inp.type = 'text'; icon.className = 'bi bi-eye-slash';
        } else {
            inp.type = 'password'; icon.className = 'bi bi-eye';
        }
    });

    function abrirModalEditarUser(index) {
        const u = utilizadores[index];
        document.getElementById('modalUtilizadorLabel').textContent = `Editar — ${u.nome}`;
        document.getElementById('userEditIndex').value  = index;
        document.getElementById('inputUserNome').value  = u.nome;
        document.getElementById('inputUserCargo').value = u.cargo;
        document.getElementById('inputUserEmail').value = u.email;
        document.getElementById('inputUserPassword').value = u.password;
        document.getElementById('inputUserMorada').value   = u.morada;
        document.getElementById('inputUserEstado').value   = u.estado;
        const av = document.getElementById('modalUserAvatar');
        av.textContent = getInitials(u.nome);
        if (u.cargo === 'Administrador') { av.style.background='#e8edff'; av.style.color='#435ebe'; }
        else { av.style.background='#e6f9ef'; av.style.color='#27ae60'; }
        modalUserInst.show();
    }

    document.getElementById('btnGuardarUtilizador')?.addEventListener('click', () => {
        const nome  = document.getElementById('inputUserNome').value.trim();
        const email = document.getElementById('inputUserEmail').value.trim();
        if (!nome || !email) { alert('Nome e email são obrigatórios.'); return; }
        const novoUser = {
            nome,
            cargo:    document.getElementById('inputUserCargo').value,
            email,
            password: document.getElementById('inputUserPassword').value,
            morada:   document.getElementById('inputUserMorada').value.trim(),
            estado:   document.getElementById('inputUserEstado').value,
        };
        const idx = document.getElementById('userEditIndex').value;
        if (idx === '') utilizadores.push(novoUser);
        else utilizadores[parseInt(idx)] = novoUser;
        modalUserInst.hide();
        renderUtilizadores();
    });

    document.getElementById('btnConfirmRemoveUser')?.addEventListener('click', () => {
        if (userToRemove !== null) {
            utilizadores.splice(userToRemove, 1);
            userToRemove = null;
            bootstrap.Modal.getInstance(document.getElementById('modalConfirmRemoveUser')).hide();
            renderUtilizadores();
        }
    });

    document.getElementById('userSearch')?.addEventListener('input', function() {
        userSearch = this.value.toLowerCase();
        userPage = 1;
        renderUtilizadores();
    });
    document.getElementById('userRoleFilter')?.addEventListener('change', function() {
        userRole = this.value;
        userPage = 1;
        renderUtilizadores();
    });

    renderUtilizadores();


    // ═══════════════════════════════════════════════════════
    //  ██████╗ ██████╗ ███╗   ██╗████████╗███████╗███╗   ██╗████████╗ ██████╗ ██████╗ ███████╗███████╗
    //  ██╔════╝██╔═══██╗████╗  ██║╚══██╔══╝██╔════╝████╗  ██║╚══██╔══╝██╔═══██╗██╔══██╗██╔════╝██╔════╝
    //  ██║     ██║   ██║██╔██╗ ██║   ██║   █████╗  ██╔██╗ ██║   ██║   ██║   ██║██████╔╝█████╗  ███████╗
    // ═══════════════════════════════════════════════════════
    const FREGUESIAS = [
        { key: 'bucelas',       nome: 'Bucelas',         lat: 38.9019, lng: -9.1165 },
        { key: 'camarate',      nome: 'União das freguesias de Camarate, Unhos e Apelação', lat: 38.8029, lng: -9.1175 },
        { key: 'fanhoes',       nome: 'Fanhões',         lat: 38.9200, lng: -9.0800 },
        { key: 'loures',        nome: 'Loures',          lat: 38.8300, lng: -9.1700 },
        { key: 'lousa',         nome: 'Lousa',           lat: 38.8100, lng: -9.1050 },
        { key: 'moscavide',     nome: 'União das freguesias de Moscavide e da Portela', lat: 38.7700, lng: -9.1020 },
        { key: 'sacavem',       nome: 'União das freguesias de Sacavém e Prior Velho', lat: 38.7900, lng: -9.1100 },
        { key: 'santairia',     nome: 'União das freguesias de Santa Iria e de São João da Madeira', lat: 38.8700, lng: -9.0700 },
        { key: 'santoantao',    nome: 'União das freguesias de Santo Antão e São Julião do Tojal', lat: 38.8500, lng: -9.1300 },
        { key: 'santoantonio',  nome: 'União das freguesias de Santo António dos Cavaleiros e Frielas', lat: 38.8400, lng: -9.1400 },
    ];

    // Gerar contentores para cada freguesia
    const VALORES_FIXOS = {
        bucelas:      [73,41,88,16,95,27,54,82],
        camarate:     [39,67,91,23,78,45,69,51],
        fanhoes:      [38,82,19,71,52,86,33,64],
        loures:       [76,42,93,18,63,87,24,68],
        lousa:        [55,74,31,79,46,92,28,57],
        moscavide:    [37,65,14,89,61,35,70,44],
        sacavem:      [56,77,25,75,50,84,13,59],
        santairia:    [72,36,81,15,53,66,29,48],
        santoantao:   [60,32,47,85,40,22,58,26],
        santoantonio: [34,80,17,62,43,75,20,61],
    };

    function getCtClass(v) {
        if (v <= 35) return 'ct-ok';
        if (v <= 80) return 'ct-warn';
        return 'ct-danger';
    }
    function getCtLabel(v) {
        if (v <= 35) return 'Normal';
        if (v <= 80) return 'Atenção';
        return 'Crítico';
    }

    // Populate filtro freguesia
    const filtroFreguesia = document.getElementById('filtroContentorFreguesia');
    if (filtroFreguesia) {
        FREGUESIAS.forEach(f => {
            const opt = document.createElement('option');
            opt.value = f.key;
            opt.textContent = f.nome.length > 40 ? f.nome.substring(0,40)+'…' : f.nome;
            filtroFreguesia.appendChild(opt);
        });
    }

    // Render stats strip
    function renderContentorStats(allValues) {
        const strip = document.getElementById('contentorStats');
        if (!strip) return;
        const total   = allValues.length;
        const criticos = allValues.filter(v => v > 80).length;
        const atencao  = allValues.filter(v => v > 35 && v <= 80).length;
        const normais  = allValues.filter(v => v <= 35).length;
        const mediaVal = Math.round(allValues.reduce((a,b)=>a+b,0)/allValues.length);

        strip.innerHTML = `
        <div class="cstat">
            <div class="cstat-icon" style="background:#eef1ff;color:#435ebe;"><i class="bi bi-trash"></i></div>
            <div><div class="cstat-val">${total}</div><div class="cstat-lbl">Total</div></div>
        </div>
        <div class="cstat">
            <div class="cstat-icon" style="background:#fde8e8;color:#e74c3c;"><i class="bi bi-exclamation-octagon"></i></div>
            <div><div class="cstat-val text-danger">${criticos}</div><div class="cstat-lbl">Críticos (&gt;80%)</div></div>
        </div>
        <div class="cstat">
            <div class="cstat-icon" style="background:#fff4e0;color:#f39c12;"><i class="bi bi-exclamation-triangle"></i></div>
            <div><div class="cstat-val text-warning">${atencao}</div><div class="cstat-lbl">Atenção</div></div>
        </div>
        <div class="cstat">
            <div class="cstat-icon" style="background:#e6f9ef;color:#27ae60;"><i class="bi bi-check-circle"></i></div>
            <div><div class="cstat-val text-success">${normais}</div><div class="cstat-lbl">Normais</div></div>
        </div>
        <div class="cstat">
            <div class="cstat-icon" style="background:#f4f6f9;color:#555;"><i class="bi bi-bar-chart"></i></div>
            <div><div class="cstat-val">${mediaVal}%</div><div class="cstat-lbl">Média Geral</div></div>
        </div>`;
    }

    function renderContentorSections() {
        const container = document.getElementById('contentorSections');
        if (!container) return;

        const searchVal  = (document.getElementById('searchContentor')?.value || '').toLowerCase();
        const estadoFilt = document.getElementById('filtroContentorEstado')?.value || '';
        const fregFilt   = document.getElementById('filtroContentorFreguesia')?.value || '';

        container.innerHTML = '';

        FREGUESIAS.forEach(f => {
            const valores = VALORES_FIXOS[f.key];
            let contentores = valores.map((v, i) => ({ idx: i+1, value: v, freguesia: f }));

            // Filtrar
            if (searchVal) contentores = contentores.filter(c =>
                `${f.nome} ${String(c.idx).padStart(3,'0')}`.toLowerCase().includes(searchVal));
            if (estadoFilt) contentores = contentores.filter(c => getCtClass(c.value) === estadoFilt);
            if (fregFilt && fregFilt !== f.key) return; // skip freguesia

            if (contentores.length === 0) return;

            // Badge summary for section header
            const criticos = valores.filter(v=>v>80).length;
            const atencao  = valores.filter(v=>v>35&&v<=80).length;

            let badgeHtml = '';
            if (criticos > 0) badgeHtml += `<span class="section-badge s-danger">${criticos} crítico${criticos>1?'s':''}</span>`;
            if (atencao  > 0) badgeHtml += `<span class="section-badge s-warn">${atencao} atenção</span>`;
            if (criticos === 0 && atencao === 0) badgeHtml = `<span class="section-badge s-ok">Normal</span>`;

            const collapseId = `collapse-${f.key}`;
            const wrapper = document.createElement('div');
            wrapper.className = 'mb-3';
            wrapper.innerHTML = `
            <div class="contentor-section-header" onclick="toggleSection('${collapseId}', this)">
                <div class="section-title">
                    <i class="bi bi-geo-alt-fill" style="color:#435ebe;"></i>
                    <span>${f.nome}</span>
                    <span style="font-size:.78rem;color:#7b8190;font-weight:400;">(${contentores.length} contentores)</span>
                </div>
                <div class="section-stats">
                    ${badgeHtml}
                    <i class="bi bi-chevron-down section-chevron"></i>
                </div>
            </div>
            <div class="collapse" id="${collapseId}">
                <div class="row g-3 mt-1">
                    ${contentores.map(c => {
                        const cls   = getCtClass(c.value);
                        const label = getCtLabel(c.value);
                        const nome  = `${f.nome.split(' ')[0]} ${String(c.idx).padStart(3,'0')}`;
                        return `<div class="col-12 col-sm-6 col-lg-4 col-xl-3">
                            <div class="contentor-card ${cls}">
                                <div class="contentor-card-body">
                                    <div class="contentor-label">
                                        <span>${nome}</span>
                                        <span class="section-badge ${cls==='ct-ok'?'s-ok':cls==='ct-warn'?'s-warn':'s-danger'}" style="font-size:.68rem;">${label}</span>
                                    </div>
                                    <div class="contentor-pct ${cls}">${c.value}%</div>
                                    <div class="contentor-prog">
                                        <div class="contentor-prog-bar ${cls}" style="width:${c.value}%;"></div>
                                    </div>
                                </div>
                                <div class="contentor-card-footer">
                                    <button class="btn-mapa-contentor"
                                        data-lat="${f.lat}" data-lng="${f.lng}" data-nome="${nome}">
                                        <i class="fa fa-map-marker"></i> Ver Mapa
                                    </button>
                                </div>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>`;
            container.appendChild(wrapper);
        });

        // Bind mapa buttons
        container.querySelectorAll('.btn-mapa-contentor').forEach(btn => {
            btn.addEventListener('click', () => {
                document.getElementById('modalMapaContentorTitle').textContent = btn.dataset.nome + ' — Localização';
                document.getElementById('iframeMapaContentor').src =
                    `https://www.google.com/maps?q=${btn.dataset.lat},${btn.dataset.lng}&z=16&output=embed`;
                new bootstrap.Modal(document.getElementById('modalMapaContentor')).show();
            });
        });
    }

    // Toggle section
    window.toggleSection = function(id, header) {
        const el = document.getElementById(id);
        const chevron = header.querySelector('.section-chevron');
        if (el.classList.contains('show')) {
            new bootstrap.Collapse(el, { toggle: false }).hide();
            chevron.classList.remove('open');
        } else {
            new bootstrap.Collapse(el, { toggle: false }).show();
            chevron.classList.add('open');
        }
    };

    // Stats (all values)
    const allContentorValues = Object.values(VALORES_FIXOS).flat();
    renderContentorStats(allContentorValues);
    renderContentorSections();

    // Filtros contentores
    document.getElementById('searchContentor')?.addEventListener('input', renderContentorSections);
    document.getElementById('filtroContentorEstado')?.addEventListener('change', renderContentorSections);
    document.getElementById('filtroContentorFreguesia')?.addEventListener('change', renderContentorSections);

    document.getElementById('btnSoCriticos')?.addEventListener('click', function() {
        const filtro = document.getElementById('filtroContentorEstado');
        if (filtro.value === 'ct-danger') {
            filtro.value = '';
            this.classList.remove('active','btn-danger');
            this.classList.add('btn-outline-danger');
        } else {
            filtro.value = 'ct-danger';
            this.classList.add('active','btn-danger');
            this.classList.remove('btn-outline-danger');
        }
        renderContentorSections();
    });


    // ═══════════════════════════════════════════════════════
    //  ██████╗  ██████╗ ███████╗████████╗███████╗███████╗
    //  ██╔══██╗██╔═══██╗██╔════╝╚══██╔══╝██╔════╝██╔════╝
    //  ██████╔╝██║   ██║███████╗   ██║   █████╗  ███████╗
    //  ██╔═══╝ ██║   ██║╚════██║   ██║   ██╔══╝  ╚════██║
    //  ██║     ╚██████╔╝███████║   ██║   ███████╗███████║
    // ═══════════════════════════════════════════════════════
    let postes = [
        { longitude: -8.6291, latitude: 41.1579, estado: 'operacional', observacoes: 'Funcionamento normal' },
        { longitude: -8.6100, latitude: 41.1496, estado: 'avariado',    observacoes: 'Lâmpada fundida' },
        { longitude: -9.1393, latitude: 38.7223, estado: 'operacional', observacoes: 'Sem ocorrências' },
        { longitude: -8.4265, latitude: 40.2110, estado: 'manutencao',  observacoes: 'Verificação elétrica agendada' },
    ];

    const modalPoste       = new bootstrap.Modal(document.getElementById('modalPoste'));
    const listaPostesEl    = document.getElementById('listaPostes');
    let posteSearchVal     = '';
    let posteEstadoFilt    = '';

    const estadoConfig = {
        operacional: { cls: 'badge-status-ok',      icon: 'bi-check-circle',       label: 'Operacional', rowCls: '' },
        avariado:    { cls: 'badge-status-error',    icon: 'bi-x-circle',           label: 'Avariado',    rowCls: 'poste-row-avariado' },
        manutencao:  { cls: 'badge-status-warning',  icon: 'bi-exclamation-circle', label: 'Manutenção',  rowCls: 'poste-row-manutencao' },
    };

    function badgePoste(estado) {
        const cfg = estadoConfig[estado] || estadoConfig.operacional;
        return `<span class="badge ${cfg.cls}"><i class="bi ${cfg.icon} me-1"></i>${cfg.label}</span>`;
    }

    function renderKpisPostes() {
        const total  = postes.length;
        const ok     = postes.filter(p=>p.estado==='operacional').length;
        const av     = postes.filter(p=>p.estado==='avariado').length;
        const man    = postes.filter(p=>p.estado==='manutencao').length;
        const strip  = document.getElementById('postesKpiStrip');
        if (!strip) return;
        strip.innerHTML = `
        <div class="pkpi-inline">
            <div class="pkpi-icon" style="background:#eef1ff;color:#435ebe;"><i class="bi bi-lightbulb-fill"></i></div>
            <div><div class="pkpi-value">${total}</div><div class="pkpi-label">Total de Postes</div></div>
        </div>
        <div class="pkpi-inline">
            <div class="pkpi-icon" style="background:#e6f9ef;color:#27ae60;"><i class="bi bi-check-circle-fill"></i></div>
            <div><div class="pkpi-value text-success">${ok}</div><div class="pkpi-label">Operacionais</div></div>
        </div>
        <div class="pkpi-inline">
            <div class="pkpi-icon" style="background:#fde8e8;color:#e74c3c;"><i class="bi bi-x-circle-fill"></i></div>
            <div><div class="pkpi-value text-danger">${av}</div><div class="pkpi-label">Avariados</div></div>
        </div>
        <div class="pkpi-inline">
            <div class="pkpi-icon" style="background:#fff4e0;color:#f39c12;"><i class="bi bi-tools"></i></div>
            <div><div class="pkpi-value text-warning">${man}</div><div class="pkpi-label">Em Manutenção</div></div>
        </div>`;
    }

    function renderTabela() {
        const filtered = postes.filter(p => {
            const matchSearch = !posteSearchVal ||
                p.observacoes.toLowerCase().includes(posteSearchVal) ||
                p.estado.toLowerCase().includes(posteSearchVal);
            const matchEstado = !posteEstadoFilt || p.estado === posteEstadoFilt;
            return matchSearch && matchEstado;
        });

        const countEl = document.getElementById('postesCount');
        if (countEl) countEl.textContent = `${filtered.length} de ${postes.length} postes`;

        const emptyEl = document.getElementById('postesEmptyState');

        if (filtered.length === 0) {
            listaPostesEl.innerHTML = '';
            if (emptyEl) emptyEl.style.display = 'block';
        } else {
            if (emptyEl) emptyEl.style.display = 'none';
            listaPostesEl.innerHTML = filtered.map((p, i) => {
                const realIdx = postes.indexOf(p);
                const cfg = estadoConfig[p.estado] || estadoConfig.operacional;
                return `<tr class="${cfg.rowCls}">
                    <td style="padding-left:1.5rem;"><strong>#${realIdx+1}</strong></td>
                    <td>
                        <div style="font-size:.88rem;font-weight:600;font-family:'Space Mono',monospace;color:#435ebe;">
                            ${p.latitude.toFixed(4)}, ${p.longitude.toFixed(4)}
                        </div>
                        <div style="font-size:.75rem;color:#7b8190;">Lat, Lng</div>
                    </td>
                    <td>${badgePoste(p.estado)}</td>
                    <td><span class="obs-tag" title="${p.observacoes}">${p.observacoes || '—'}</span></td>
                    <td>
                        <div class="poste-map-thumb" onclick="abrirMapaPoste(${realIdx})" title="Ver mapa">
                            <i class="fa fa-map-marker"></i>
                        </div>
                    </td>
                    <td style="padding-right:1.5rem;">
                        <div class="tbl-actions">
                            <button class="btn btn-outline-primary btn-edit-poste" data-index="${realIdx}" title="Editar">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-outline-danger btn-remove-poste" data-index="${realIdx}" title="Remover">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>`;
            }).join('');

            document.querySelectorAll('.btn-edit-poste').forEach(btn => {
                btn.addEventListener('click', () => abrirModalEditarPoste(parseInt(btn.dataset.index)));
            });
            document.querySelectorAll('.btn-remove-poste').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm(`Remover Poste #${parseInt(btn.dataset.index)+1}?`)) {
                        postes.splice(parseInt(btn.dataset.index), 1);
                        renderTabela();
                        renderKpisPostes();
                    }
                });
            });
        }

        renderKpisPostes();
    }

    window.abrirMapaPoste = function(index) {
        const p = postes[index];
        document.getElementById('modalMapaPosteTitle').textContent = `Poste #${index+1} — Localização`;
        document.getElementById('iframeMapaPoste').src =
            `https://www.google.com/maps?q=${p.latitude},${p.longitude}&z=16&output=embed`;
        new bootstrap.Modal(document.getElementById('modalMapaPoste')).show();
    };

    document.getElementById('btnNovoPoste')?.addEventListener('click', () => {
        document.getElementById('modalPosteLabel').textContent = 'Adicionar Poste';
        document.getElementById('posteIndex').value       = '';
        document.getElementById('inputLongitude').value   = '';
        document.getElementById('inputLatitude').value    = '';
        document.getElementById('inputEstado').value      = 'operacional';
        document.getElementById('inputObservacoes').value = '';
        modalPoste.show();
    });

    function abrirModalEditarPoste(index) {
        const p = postes[index];
        document.getElementById('modalPosteLabel').textContent  = `Editar Poste #${index+1}`;
        document.getElementById('posteIndex').value             = index;
        document.getElementById('inputLongitude').value         = p.longitude;
        document.getElementById('inputLatitude').value          = p.latitude;
        document.getElementById('inputEstado').value            = p.estado;
        document.getElementById('inputObservacoes').value       = p.observacoes;
        modalPoste.show();
    }

    document.getElementById('btnGuardarPoste')?.addEventListener('click', () => {
        const longitude   = parseFloat(document.getElementById('inputLongitude').value);
        const latitude    = parseFloat(document.getElementById('inputLatitude').value);
        const estado      = document.getElementById('inputEstado').value;
        const observacoes = document.getElementById('inputObservacoes').value.trim();
        if (isNaN(longitude) || isNaN(latitude)) {
            alert('Preenche a longitude e latitude corretamente.'); return;
        }
        const index = document.getElementById('posteIndex').value;
        if (index === '') postes.push({ longitude, latitude, estado, observacoes });
        else postes[parseInt(index)] = { longitude, latitude, estado, observacoes };
        modalPoste.hide();
        renderTabela();
    });

    // Filtros postes
    document.getElementById('searchPostes')?.addEventListener('input', function() {
        posteSearchVal = this.value.toLowerCase();
        renderTabela();
    });
    document.getElementById('filtroPostesEstado')?.addEventListener('change', function() {
        posteEstadoFilt = this.value;
        renderTabela();
    });

    renderTabela();


    // ═══════════════════════════════════════════════════════
    //  PARQUES (INALTERADO)
    // ═══════════════════════════════════════════════════════
    let parques = [
        { nome:'Parque Central',  capacidade:250, ocupados:100, tipo:'Subterrâneo', tarifa:1.50, morada:'Av. Central, Loures',      horario:'00h–24h', mr:8,  ev:4, lat:38.8300, lng:-9.1700 },
        { nome:'Parque Norte',    capacidade:180, ocupados:153, tipo:'Coberto',     tarifa:1.00, morada:'Rua do Norte, Loures',     horario:'07h–22h', mr:6,  ev:2, lat:38.8350, lng:-9.1680 },
        { nome:'Parque Sul',      capacidade:120, ocupados:42,  tipo:'Descoberto',  tarifa:0.50, morada:'Rua do Sul, Sacavém',      horario:'08h–20h', mr:4,  ev:0, lat:38.7900, lng:-9.1100 },
        { nome:'Parque Oriente',  capacidade:300, ocupados:261, tipo:'Subterrâneo', tarifa:2.00, morada:'Av. Oriente, Moscavide',   horario:'00h–24h', mr:10, ev:6, lat:38.7700, lng:-9.1000 },
        { nome:'Parque Camarate', capacidade:90,  ocupados:38,  tipo:'Descoberto',  tarifa:0.00, morada:'Largo Principal, Camarate',horario:'00h–24h', mr:3,  ev:0, lat:38.8029, lng:-9.1175 },
        { nome:'Parque Santa Iria',capacidade:200,ocupados:148, tipo:'Coberto',     tarifa:1.20, morada:'Rua das Acácias, Santa Iria',horario:'06h–23h',mr:7, ev:3, lat:38.8700, lng:-9.0700 },
    ];

    function getPct(p) { return Math.round((p.ocupados/p.capacidade)*100); }
    function getClasse(pct) { return pct>80?'critico':pct>=50?'atencao':'normal'; }
    function getTipoIcon(tipo) { return tipo==='Subterrâneo'?'🏗️':tipo==='Coberto'?'🏢':'☀️'; }

    function atualizarKpis() {
        const total  = parques.length;
        const cheios = parques.filter(p=>getPct(p)>80).length;
        const media  = Math.round(parques.reduce((s,p)=>s+getPct(p),0)/total);
        const livres = parques.reduce((s,p)=>s+(p.capacidade-p.ocupados),0);
        document.getElementById('pkpi-total').textContent  = total;
        document.getElementById('pkpi-cheios').textContent = cheios;
        document.getElementById('pkpi-media').textContent  = media+'%';
        document.getElementById('pkpi-livres').textContent = livres;
        const sync = document.getElementById('parque-sync-time');
        if (sync) { const n=new Date(); sync.textContent=n.toLocaleDateString('pt-PT')+' — '+n.toLocaleTimeString('pt-PT'); }
    }

    function renderAlertas(lista) {
        const box = document.getElementById('alertasParques');
        if (!box) return;
        const criticos = lista.filter(p=>getPct(p)>80);
        const atencao  = lista.filter(p=>{const pct=getPct(p);return pct>=70&&pct<=80;});
        let html='';
        criticos.forEach(p=>{html+=`<div class="alert alert-admin alert-danger d-flex align-items-center gap-2 mb-2"><i class="bi bi-exclamation-octagon-fill fs-5"></i><div><strong>${p.nome}</strong> está com ${getPct(p)}% de ocupação — considere desviar tráfego para alternativas próximas.</div></div>`;});
        atencao.forEach(p=>{html+=`<div class="alert alert-admin alert-warning d-flex align-items-center gap-2 mb-2"><i class="bi bi-exclamation-triangle-fill fs-5"></i><div><strong>${p.nome}</strong> está com ${getPct(p)}% de ocupação — monitorizar.</div></div>`;});
        box.innerHTML=html;
    }

    function renderParques(lista) {
        const grid = document.getElementById('gridParques');
        if (!grid) return;
        grid.innerHTML='';
        lista.forEach((p,i)=>{
            const realIndex=parques.indexOf(p);
            const pct=getPct(p), cls=getClasse(pct), livres=p.capacidade-p.ocupados;
            const tarifaStr=p.tarifa===0?'Gratuito':`${p.tarifa.toFixed(2)} €/h`;
            let alertaHtml='';
            if (cls==='critico') alertaHtml=`<div class="parque-alerta"><i class="bi bi-exclamation-octagon-fill"></i> Capacidade crítica — redirecionamento recomendado</div>`;
            else if (pct>=70) alertaHtml=`<div class="parque-alerta atencao"><i class="bi bi-exclamation-triangle-fill"></i> Ocupação elevada — a monitorizar</div>`;
            const col=document.createElement('div');
            col.className='col-12 col-md-6 col-xl-4 parque-col';
            col.dataset.nome=p.nome.toLowerCase(); col.dataset.classe=cls; col.dataset.tipo=p.tipo;
            col.innerHTML=`<div class="parque-card ${cls} h-100">
                <div class="parque-card-header">
                    <div class="parque-titulo"><span>${p.nome}</span>
                    <span class="badge ${cls==='critico'?'bg-danger':cls==='atencao'?'bg-warning text-dark':'bg-success'}" style="font-size:.75rem;">${cls==='critico'?'Crítico':cls==='atencao'?'Atenção':'Normal'}</span></div>
                    <div class="parque-subtitulo"><i class="bi bi-geo-alt"></i> ${p.morada}</div>
                </div>
                <div class="parque-ocupacao-wrap">
                    <div class="d-flex align-items-end justify-content-between mb-1">
                        <div><span class="parque-pct-num ${cls}">${pct}%</span><span style="font-size:.82rem;color:#aaa;margin-left:4px;">ocupado</span></div>
                        <div class="text-end"><div style="font-size:1.1rem;font-weight:700;color:#2c3e50;">${livres}</div><div style="font-size:.75rem;color:#aaa;">lugares livres</div></div>
                    </div>
                    <div class="parque-prog"><div class="parque-prog-bar ${cls}" style="width:${pct}%"></div></div>
                    <div class="parque-lugares-label">${p.ocupados} / ${p.capacidade} lugares ocupados</div>
                </div>
                ${alertaHtml}
                <div class="parque-info-grid">
                    <div class="parque-info-item"><span class="parque-info-label"><i class="bi bi-clock me-1"></i>Horário</span><span class="parque-info-value">${p.horario}</span></div>
                    <div class="parque-info-item"><span class="parque-info-label"><i class="bi bi-currency-euro me-1"></i>Tarifa</span><span class="parque-info-value">${tarifaStr}</span></div>
                    <div class="parque-info-item"><span class="parque-info-label"><i class="bi bi-building me-1"></i>Tipo</span><span class="parque-info-value">${getTipoIcon(p.tipo)} ${p.tipo}</span></div>
                    <div class="parque-info-item"><span class="parque-info-label"><i class="bi bi-people me-1"></i>Capacidade</span><span class="parque-info-value">${p.capacidade} lugares</span></div>
                </div>
                <div class="parque-tags">
                    ${p.mr>0?`<span class="parque-tag mr"><i class="bi bi-person-wheelchair"></i> ${p.mr} MR</span>`:''}
                    ${p.ev>0?`<span class="parque-tag ev"><i class="bi bi-lightning-charge-fill"></i> ${p.ev} EV</span>`:''}
                    <span class="parque-tag tipo">${p.tipo}</span>
                    ${p.tarifa===0?'<span class="parque-tag ev">Gratuito</span>':''}
                </div>
                <div class="parque-actions">
                    <button class="btn btn-sm btn-outline-secondary btn-parque-mapa" data-lat="${p.lat}" data-lng="${p.lng}" data-nome="${p.nome}"><i class="fa fa-map-marker me-1"></i>Mapa</button>
                    <button class="btn btn-sm btn-outline-primary btn-parque-detalhe" data-index="${realIndex}"><i class="bi bi-info-circle me-1"></i>Detalhes</button>
                    <button class="btn btn-sm btn-outline-warning btn-parque-editar" data-index="${realIndex}"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-outline-danger btn-parque-remover" data-index="${realIndex}"><i class="bi bi-trash"></i></button>
                </div>
            </div>`;
            grid.appendChild(col);
        });
        document.querySelectorAll('.btn-parque-mapa').forEach(btn=>{
            btn.addEventListener('click',function(){
                document.getElementById('modalMapaParqueTitle').textContent=this.dataset.nome+' — Localização';
                document.getElementById('iframeMapaParque').src=`https://www.google.com/maps?q=${this.dataset.lat},${this.dataset.lng}&z=16&output=embed`;
                new bootstrap.Modal(document.getElementById('modalMapaParque')).show();
            });
        });
        document.querySelectorAll('.btn-parque-detalhe').forEach(btn=>{btn.addEventListener('click',function(){abrirDetalheParque(parseInt(this.dataset.index));});});
        document.querySelectorAll('.btn-parque-editar').forEach(btn=>{btn.addEventListener('click',function(){abrirModalEditarParque(parseInt(this.dataset.index));});});
        document.querySelectorAll('.btn-parque-remover').forEach(btn=>{
            btn.addEventListener('click',function(){
                const idx=parseInt(this.dataset.index);
                if(confirm(`Remover "${parques[idx].nome}"?`)){parques.splice(idx,1);renderParques(parques);atualizarKpis();renderAlertas(parques);}
            });
        });
        renderAlertas(lista);
    }

    function abrirDetalheParque(index) {
        const p=parques[index], pct=getPct(p), cls=getClasse(pct);
        const hist=[{hora:'08:00',pct:20},{hora:'10:00',pct:45},{hora:'12:00',pct:72},{hora:'14:00',pct:68},{hora:'16:00',pct:80},{hora:'18:00',pct:pct}];
        const barras=hist.map(h=>{const c=getClasse(h.pct);return`<div class="d-flex flex-column align-items-center" style="flex:1;"><div style="height:80px;display:flex;align-items:flex-end;width:100%;"><div style="width:100%;height:${h.pct}%;border-radius:4px 4px 0 0;background:${c==='critico'?'#e74c3c':c==='atencao'?'#f39c12':'#2ecc71'};"></div></div><div style="font-size:.7rem;color:#aaa;margin-top:4px;">${h.hora}</div><div style="font-size:.72rem;font-weight:700;">${h.pct}%</div></div>`;}).join('');
        document.getElementById('modalParqueDetalheTitle').textContent=p.nome+' — Detalhes';
        document.getElementById('modalParqueDetalheBody').innerHTML=`<div class="row g-3"><div class="col-md-5"><div class="text-center mb-3"><div style="font-size:3.5rem;font-weight:800;" class="${cls==='critico'?'text-danger':cls==='atencao'?'text-warning':'text-success'}">${pct}%</div><div class="text-muted" style="font-size:.85rem;">${p.ocupados} / ${p.capacidade} lugares</div></div><div class="parque-prog mb-3"><div class="parque-prog-bar ${cls}" style="width:${pct}%"></div></div><table class="table table-sm table-borderless" style="font-size:.85rem;"><tr><td class="text-muted">Tipo</td><td><strong>${p.tipo}</strong></td></tr><tr><td class="text-muted">Tarifa</td><td><strong>${p.tarifa===0?'Gratuito':p.tarifa.toFixed(2)+' €/h'}</strong></td></tr><tr><td class="text-muted">Horário</td><td><strong>${p.horario}</strong></td></tr><tr><td class="text-muted">Morada</td><td><strong>${p.morada}</strong></td></tr><tr><td class="text-muted">Lugares MR</td><td><strong>${p.mr}</strong></td></tr><tr><td class="text-muted">Lugares EV</td><td><strong>${p.ev}</strong></td></tr></table></div><div class="col-md-7"><div style="font-weight:700;font-size:.85rem;color:#7b8190;margin-bottom:.5rem;">OCUPAÇÃO AO LONGO DO DIA (ESTIMADO)</div><div style="display:flex;gap:6px;align-items:flex-end;height:110px;">${barras}</div><hr><div style="font-weight:700;font-size:.85rem;color:#7b8190;margin-bottom:.5rem;">DISTRIBUIÇÃO DE LUGARES</div><div class="row g-2 text-center"><div class="col-4"><div style="background:#e8edff;border-radius:10px;padding:10px;"><div style="font-size:1.3rem;font-weight:700;color:#435ebe;">${p.capacidade-p.ocupados}</div><div style="font-size:.72rem;color:#7b8190;">Livres</div></div></div><div class="col-4"><div style="background:#fde8e8;border-radius:10px;padding:10px;"><div style="font-size:1.3rem;font-weight:700;color:#e74c3c;">${p.mr}</div><div style="font-size:.72rem;color:#7b8190;">Mobilidade Red.</div></div></div><div class="col-4"><div style="background:#e6f9ef;border-radius:10px;padding:10px;"><div style="font-size:1.3rem;font-weight:700;color:#27ae60;">${p.ev}</div><div style="font-size:.72rem;color:#7b8190;">Elétricos</div></div></div></div></div></div>`;
        new bootstrap.Modal(document.getElementById('modalParqueDetalhe')).show();
    }

    document.getElementById('btnNovoParque')?.addEventListener('click',()=>{
        document.getElementById('modalNovoParqueLabel').textContent='Adicionar Parque';
        document.getElementById('parqueEditIndex').value='';
        ['inputParqueNome','inputParqueCapacidade','inputParqueOcupados','inputParqueTarifa','inputParqueMR','inputParqueEV','inputParqueMorada','inputParqueLat','inputParqueLng'].forEach(id=>{document.getElementById(id).value='';});
        document.getElementById('inputParqueTipo').value='Coberto';
        new bootstrap.Modal(document.getElementById('modalNovoParque')).show();
    });

    function abrirModalEditarParque(index) {
        const p=parques[index];
        document.getElementById('modalNovoParqueLabel').textContent='Editar '+p.nome;
        document.getElementById('parqueEditIndex').value=index;
        document.getElementById('inputParqueNome').value=p.nome;
        document.getElementById('inputParqueCapacidade').value=p.capacidade;
        document.getElementById('inputParqueOcupados').value=p.ocupados;
        document.getElementById('inputParqueTipo').value=p.tipo;
        document.getElementById('inputParqueTarifa').value=p.tarifa;
        document.getElementById('inputParqueMR').value=p.mr;
        document.getElementById('inputParqueEV').value=p.ev;
        document.getElementById('inputParqueMorada').value=p.morada;
        document.getElementById('inputParqueLat').value=p.lat;
        document.getElementById('inputParqueLng').value=p.lng;
        new bootstrap.Modal(document.getElementById('modalNovoParque')).show();
    }

    document.getElementById('btnGuardarParque')?.addEventListener('click',()=>{
        const nome=document.getElementById('inputParqueNome').value.trim();
        const capacidade=parseInt(document.getElementById('inputParqueCapacidade').value);
        const ocupados=parseInt(document.getElementById('inputParqueOcupados').value);
        if(!nome||isNaN(capacidade)||isNaN(ocupados)){alert('Preenche pelo menos o nome, capacidade e lugares ocupados.');return;}
        const novoParque={nome,capacidade,ocupados,tipo:document.getElementById('inputParqueTipo').value,tarifa:parseFloat(document.getElementById('inputParqueTarifa').value)||0,mr:parseInt(document.getElementById('inputParqueMR').value)||0,ev:parseInt(document.getElementById('inputParqueEV').value)||0,morada:document.getElementById('inputParqueMorada').value.trim()||'—',horario:'00h–24h',lat:parseFloat(document.getElementById('inputParqueLat').value)||38.83,lng:parseFloat(document.getElementById('inputParqueLng').value)||-9.17};
        const idx=document.getElementById('parqueEditIndex').value;
        if(idx==='') parques.push(novoParque); else parques[parseInt(idx)]=novoParque;
        bootstrap.Modal.getInstance(document.getElementById('modalNovoParque')).hide();
        renderParques(parques);
        atualizarKpis();
    });

    function aplicarFiltrosParques() {
        const texto=(document.getElementById('pesquisaParque')?.value||'').toLowerCase();
        const estado=document.getElementById('filtroParqueEstado')?.value||'';
        const tipo=document.getElementById('filtroParqueTipo')?.value||'';
        document.querySelectorAll('.parque-col').forEach(col=>{
            const matchNome=!texto||col.dataset.nome.includes(texto);
            const matchEstado=!estado||col.dataset.classe===estado;
            const matchTipo=!tipo||col.dataset.tipo===tipo;
            col.classList.toggle('parque-col-oculto',!(matchNome&&matchEstado&&matchTipo));
        });
    }
    document.getElementById('pesquisaParque')?.addEventListener('input', aplicarFiltrosParques);
    document.getElementById('filtroParqueEstado')?.addEventListener('change', aplicarFiltrosParques);
    document.getElementById('filtroParqueTipo')?.addEventListener('change', aplicarFiltrosParques);
    document.getElementById('btnParquesCriticos')?.addEventListener('click',function(){
        const filtro=document.getElementById('filtroParqueEstado');
        if(filtro.value==='critico'){filtro.value='';this.classList.remove('active','btn-danger');this.classList.add('btn-outline-danger');}
        else{filtro.value='critico';this.classList.add('active','btn-danger');this.classList.remove('btn-outline-danger');}
        aplicarFiltrosParques();
    });

    renderParques(parques);
    atualizarKpis();

})();