package com.smartspend.service;

import com.smartspend.dto.response.TransactionResponse;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CsvExportService {

    public String toCsv(List<TransactionResponse> transactions) {
        StringBuilder sb = new StringBuilder();
        sb.append("ID,Date,Title,Category,Type,Amount,Description\r\n");

        if (transactions == null || transactions.isEmpty()) {
            return sb.toString();
        }

        for (TransactionResponse tx : transactions) {
            sb.append(escape(tx.id()))
                .append(',')
                .append(escape(tx.transactionDate()))
                .append(',')
                .append(escape(tx.title()))
                .append(',')
                .append(escape(tx.category()))
                .append(',')
                .append(escape(tx.type()))
                .append(',')
                .append(escape(tx.amount() != null ? tx.amount().toPlainString() : "0.00"))
                .append(',')
                .append(escape(tx.description()))
                .append("\r\n");
        }
        return sb.toString();
    }

    private String escape(Object raw) {
        if (raw == null) {
            return "";
        }
        String value = String.valueOf(raw);
        // Prevent CSV spreadsheet formula injection
        if (!value.isEmpty()) {
            char first = value.charAt(0);
            if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
                value = "'" + value;
            }
        }
        if (value.contains(",") || value.contains("\"") || value.contains("\n") || value.contains("\r")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
