// src/templates.js

export const acceptanceTemplate = `
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Акт прийому № {{order.order_num}}</title>
    <style>
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
        body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10pt; color: #333; line-height: 1.4; }
        .page { width: 210mm; min-height: 297mm; padding: 15mm; margin: 0 auto; box-sizing: border-box; }
        h1 { font-size: 16pt; text-align: center; margin: 0 0 5px 0; }
        h2 { font-size: 12pt; text-align: center; margin: 0 0 20px 0; font-weight: normal; }
        .profile { text-align: center; font-size: 9pt; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; vertical-align: top; }
        th { background-color: #f7f7f7; font-weight: 600; }
        .signatures { margin-top: 40px; display: flex; justify-content: space-between; }
        .sig-col { width: 48%; }
        .sig-line { margin-top: 40px; border-bottom: 1px solid #555; }
        .fine-print { font-size: 8pt; color: #666; margin-top: 20px; }
        .fine-print h3 { font-size: 9pt; color: #333; margin: 10px 0 5px; }
        .fine-print ol, .fine-print ul { padding-left: 20px; margin: 0; }
    </style>
</head>
<body>
    <div class="page">
        <div class="profile">
            <strong>{{profile.name}}</strong><br>
            {{profile.address}}, тел: {{profile.phone}}
        </div>
        <h1>АКТ ПРИЙОМУ-ПЕРЕДАЧІ ОБЛАДНАННЯ В РЕМОНТ</h1>
        <h2>до замовлення № {{order.order_num}} від {{current_date}}</h2>
        
        <table>
            <tr><th colspan="2">Інформація про клієнта</th></tr>
            <tr><td width="30%">ПІБ / Організація</td><td>{{order.client}}</td></tr>
            <tr><td>Телефон</td><td>{{order.phone}}</td></tr>
        </table>

        <table>
            <tr><th colspan="2">Інформація про пристрій</th></tr>
            <tr><td width="30%">Пристрій</td><td>{{order.manufacturer}} {{order.model}}</td></tr>
            <tr><td>Серійний номер (S/N)</td><td>{{order.serial_number}}</td></tr>
            <tr><td>Зовнішній вигляд та комплектація</td><td>{{order.device_condition}}</td></tr>
            <tr><td>Заявлена несправність (зі слів клієнта)</td><td>{{order.issue_description}}</td></tr>
        </table>
        
        <div class="fine-print">
            <!-- editable: Умови прийому -->
            <h3>Умови приймання обладнання в ремонт:</h3>
            <ol>
                <li>Сервісний центр (СЦ) проводить діагностику для визначення несправності та вартості ремонту. Попередня вартість становить: <strong>{{order.estimated_cost}}</strong>. Остаточна вартість може бути змінена після повної діагностики, про що клієнт буде повідомлений додатково.</li>
                <li>СЦ не несе відповідальності за можливу втрату даних на пристрої (фото, контакти, документи тощо). Клієнт зобов'язаний самостійно зробити резервну копію даних перед здачею пристрою в ремонт.</li>
                <li>СЦ не несе відповідальності за несправності, що не були заявлені клієнтом при здачі обладнання, а також за приховані дефекти, які неможливо було виявити при первинному огляді.</li>
                <li>У разі відмови від ремонту після проведення діагностики, клієнт зобов'язується сплатити вартість діагностичних робіт згідно з прейскурантом СЦ.</li>
                <li>Термін зберігання відремонтованого обладнання становить 30 днів з моменту повідомлення клієнта про готовність. Після закінчення цього терміну СЦ має право утилізувати обладнання.</li>
            </ol>
            <!-- /editable -->
            <p style="margin-top: 15px;">Підписуючи цей акт, я підтверджую, що ознайомлений та згоден з вищевказаними умовами.</p>
        </div>

        <div class="signatures">
            <div class="sig-col">Представник СЦ: <div class="sig-line"></div></div>
            <div class="sig-col">Клієнт: <div class="sig-line"></div></div>
        </div>
    </div>
</body>
</html>
`;

export const completionTemplate = `
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Акт виконаних робіт № {{order.order_num}}</title>
    <style>
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
        body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10pt; color: #333; line-height: 1.4; }
        .page { width: 210mm; min-height: 297mm; padding: 15mm; margin: 0 auto; box-sizing: border-box; }
        h1 { font-size: 16pt; text-align: center; margin: 0 0 5px 0; }
        h2 { font-size: 12pt; text-align: center; margin: 0 0 20px 0; font-weight: normal; }
        .profile { text-align: center; font-size: 9pt; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; vertical-align: top; }
        th { background-color: #f7f7f7; font-weight: 600; }
        .total-row td { font-weight: bold; background-color: #f7f7f7; }
        .signatures { margin-top: 40px; display: flex; justify-content: space-between; }
        .sig-col { width: 48%; }
        .sig-line { margin-top: 40px; border-bottom: 1px solid #555; }
        .fine-print { font-size: 8pt; color: #666; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="page">
        <div class="profile">
            <strong>{{profile.name}}</strong><br>
            {{profile.address}}, тел: {{profile.phone}}
        </div>
        <h1>АКТ ВИКОНАНИХ РОБІТ</h1>
        <h2>до замовлення № {{order.order_num}} від {{current_date}}</h2>
        
        <table>
            <tr><td width="30%">Клієнт</td><td>{{order.client}} ({{order.phone}})</td></tr>
            <tr><td>Пристрій</td><td>{{order.manufacturer}} {{order.model}} (S/N: {{order.serial_number}})</td></tr>
        </table>
        
        <table>
            <tr><th colspan="2">Деталізація робіт та витрат</th></tr>
            <tr><td width="30%">Результати діагностики</td><td>{{order.diagnostic_results}}</td></tr>
            <tr><td>Виконані роботи</td><td>{{order.repair_actions}}</td></tr>
            <tr><td>Використані запчастини</td><td>{{order.parts_list}}</td></tr>
            <tr><td>Вартість робіт</td><td>{{order.labor_cost_formatted}}</td></tr>
            <tr><td>Вартість запчастин</td><td>{{order.parts_cost_formatted}}</td></tr>
            <tr class="total-row"><td>Загальна вартість до сплати</td><td>{{order.cost_formatted}}</td></tr>
        </table>

        <div class="fine-print">
            <!-- editable: Заключний текст -->
            <p>Вищевказані роботи виконані повністю та в строк. Замовник претензій по об'єму, якості та термінам виконання робіт не має. Обладнання отримав у справному стані, перевірив у присутності представника виконавця.</p>
            <!-- /editable -->
        </div>

        <div class="signatures">
            <div class="sig-col">Виконавець: <div class="sig-line"></div></div>
            <div class="sig-col">Замовник: <div class="sig-line"></div></div>
        </div>
    </div>
</body>
</html>
`;

export const warrantyTemplate = `
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Гарантійний талон № {{order.order_num}}</title>
    <style>
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
        body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10pt; color: #333; line-height: 1.4; }
        .page { width: 210mm; min-height: 148.5mm; padding: 10mm; margin: 0 auto; box-sizing: border-box; border: 1px solid #888; }
        h1 { font-size: 14pt; text-align: center; margin: 0 0 15px 0; }
        .profile { text-align: center; font-size: 9pt; margin-bottom: 15px; border-bottom: 1px solid #ccc; padding-bottom: 10px; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 4px 0; }
        td:first-child { font-weight: 600; width: 35%; }
        .warranty-terms { font-size: 8pt; color: #666; margin-top: 20px; }
        .warranty-terms h4 { font-size: 9pt; color: #333; margin: 10px 0 5px; }
        .warranty-terms ol { padding-left: 18px; margin: 0; }
    </style>
</head>
<body>
    <div class="page">
        <div class="profile">
            <strong>{{profile.name}}</strong><br>
            {{profile.address}}, тел: {{profile.phone}}
        </div>
        <h1>ГАРАНТІЙНИЙ ТАЛОН</h1>
        
        <table>
            <tr><td>Замовлення №:</td><td>{{order.order_num}}</td></tr>
            <tr><td>Клієнт:</td><td>{{order.client}}</td></tr>
            <tr><td>Пристрій:</td><td>{{order.manufacturer}} {{order.model}}</td></tr>
            <tr><td>Серійний номер:</td><td>{{order.serial_number}}</td></tr>
            <tr><td>Дата видачі:</td><td>{{current_date}}</td></tr>
            <tr><td>Термін гарантії:</td><td><strong>{{order.warranty_period}} днів</strong> (до {{warranty_end_date}})</td></tr>
        </table>

        <div class="warranty-terms">
            <!-- editable: Умови гарантії -->
            <h4>Умови гарантійного обслуговування:</h4>
            <ol>
                <li>Гарантія розповсюджується виключно на виконані роботи та замінені комплектуючі, що вказані в акті виконаних робіт № {{order.order_num}}.</li>
                <li>Гарантійне обслуговування не проводиться у наступних випадках:
                    <ul>
                        <li>Пошкодження або відсутність гарантійних пломб.</li>
                        <li>Наявність механічних пошкоджень, тріщин, сколів, що виникли після видачі пристрою з ремонту.</li>
                        <li>Пошкодження, викликані потраплянням рідини, комах або сторонніх предметів всередину пристрою.</li>
                        <li>Пошкодження, викликані використанням неоригінальних аксесуарів або зарядних пристроїв.</li>
                        <li>Спроби самостійного ремонту або втручання третіх осіб.</li>
                    </ul>
                </li>
                <li>Гарантія не розповсюджується на програмне забезпечення, налаштування та збереження даних користувача.</li>
                <li>Для гарантійного обслуговування необхідно пред'явити цей талон та акт виконаних робіт.</li>
            </ol>
            <!-- /editable -->
        </div>
    </div>
</body>
</html>
`;

export const diagnosticTemplate = `
<!DOCTYPE html>
<html lang="uk">
<head>
    <meta charset="UTF-8">
    <title>Акт діагностики № {{order.order_num}}</title>
    <style>
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
        body { font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10pt; color: #333; line-height: 1.4; }
        .page { width: 210mm; min-height: 297mm; padding: 15mm; margin: 0 auto; box-sizing: border-box; }
        h1 { font-size: 16pt; text-align: center; margin: 0 0 5px 0; }
        h2 { font-size: 12pt; text-align: center; margin: 0 0 20px 0; font-weight: normal; }
        .profile { text-align: center; font-size: 9pt; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; vertical-align: top; }
        th { background-color: #f7f7f7; font-weight: 600; }
        .signatures { margin-top: 40px; display: flex; justify-content: space-between; }
        .sig-col { width: 48%; }
        .sig-line { margin-top: 40px; border-bottom: 1px solid #555; }
        .fine-print { font-size: 8pt; color: #666; margin-top: 20px; }
    </style>
</head>
<body>
    <div class="page">
        <div class="profile">
            <strong>{{profile.name}}</strong><br>
            {{profile.address}}, тел: {{profile.phone}}
        </div>
        <h1>АКТ ТЕХНІЧНОГО ОГЛЯДУ (ДІАГНОСТИКИ)</h1>
        <h2>до замовлення № {{order.order_num}} від {{current_date}}</h2>
        
        <table>
            <tr><td width="30%">Клієнт</td><td>{{order.client}} ({{order.phone}})</td></tr>
            <tr><td>Пристрій</td><td>{{order.manufacturer}} {{order.model}} (S/N: {{order.serial_number}})</td></tr>
            <tr><td>Заявлена несправність</td><td>{{order.issue_description}}</td></tr>
        </table>
        
        <table>
            <tr><th>Результати діагностики</th></tr>
            <!-- editable: Результати діагностики -->
            <tr><td>{{order.diagnostic_results}}</td></tr>
            <!-- /editable -->
        </table>
        
        <table>
            <tr><th>Рекомендовані роботи та запчастини</th></tr>
            <!-- editable: Рекомендовані роботи -->
            <tr><td>{{order.repair_actions}}</td></tr>
            <!-- /editable -->
        </table>

        <p style="margin-top: 15px;">Орієнтовна вартість ремонту: <strong>{{order.estimated_cost}}</strong></p>
        
        <div class="fine-print">
            <!-- editable: Примітки діагностики -->
            <p><strong>Примітка:</strong> Даний акт відображає результати первинної діагностики. В процесі ремонту можуть бути виявлені приховані несправності, що може вплинути на остаточну вартість та терміни виконання робіт. Всі зміни будуть узгоджені з клієнтом додатково.</p>
            <!-- /editable -->
        </div>

        <div class="signatures">
            <div class="sig-col">Майстер: <div class="sig-line"></div></div>
            <div class="sig-col">З результатами ознайомлений: <div class="sig-line"></div></div>
        </div>
    </div>
</body>
</html>
`;
