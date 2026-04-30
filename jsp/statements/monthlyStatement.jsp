<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<html>
<head>
    <title>Monthly Account Statement</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 24px; }
        h2 { margin-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
        th { background: #f4f4f4; }
    </style>
</head>
<body>
<h2>Account Statement</h2>
<p>Account Number: ${accountNumber}</p>
<p>Customer Name: ${customerName}</p>
<p>Month: ${statementMonth}</p>

<table>
    <thead>
    <tr>
        <th>Date</th>
        <th>Description</th>
        <th>Debit</th>
        <th>Credit</th>
        <th>Balance</th>
    </tr>
    </thead>
    <tbody>
    <c:forEach var="tx" items="${transactions}">
        <tr>
            <td>${tx.date}</td>
            <td>${tx.description}</td>
            <td>${tx.debit}</td>
            <td>${tx.credit}</td>
            <td>${tx.balance}</td>
        </tr>
    </c:forEach>
    </tbody>
</table>
</body>
</html>
